#!/usr/bin/env python3
"""Check the podcast feed after a publish.

Usage:
  python3 pipeline/check_feed.py https://www.einyaakovshiur.com/feed.xml
  python3 pipeline/check_feed.py saved-feed.xml          # a feed fetched some other way

Checks every episode the apps would see:
  - the feed parses, has a podcast:guid, and no two episodes share a guid or an audio URL;
  - each MP3 answers HEAD with 200 and exactly the length the feed declares;
  - each MP3 answers a byte-range request with 206 (Apple requires it);
  - the cover image loads, and each chapters/transcript file loads when reachable.
An OP3 prefix (https://op3.dev/e/...) is stripped before testing, so checks don't count as downloads.
Exits 1 if anything is wrong, so it can gate a release.
"""
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET

NS = {"itunes": "http://www.itunes.com/dtds/podcast-1.0.dtd", "podcast": "https://podcastindex.org/namespace/1.0"}
UA = {"User-Agent": "EinYaakovFeedCheck/1.0"}  # the audio host refuses Python's default user agent


def req(url, method="GET", headers=None):
    r = urllib.request.Request(url, method=method, headers={**UA, **(headers or {})})
    try:
        with urllib.request.urlopen(r, timeout=30) as resp:
            if method == "GET" and "Range" in (headers or {}):
                resp.read(16)
            elif method == "GET":
                resp.read()
            return resp.status, resp.headers
    except urllib.error.HTTPError as e:
        return e.code, e.headers
    except Exception as e:  # network refusal, timeout
        return None, str(e)


def direct(url):
    return "https://" + url[len("https://op3.dev/e/"):] if url.startswith("https://op3.dev/e/") else url


def main(src):
    if src.startswith("http"):
        r = urllib.request.Request(src, headers=UA)
        xml = urllib.request.urlopen(r, timeout=30).read()
    else:
        xml = open(src, "rb").read()
    problems, notes = [], []
    ch = ET.fromstring(xml).find("channel")
    if ch is None:
        sys.exit("No <channel> in the feed")
    if ch.find("podcast:guid", NS) is None:
        problems.append("channel has no podcast:guid")
    img = ch.find("itunes:image", NS)
    if img is None:
        problems.append("channel has no itunes:image")
    else:
        st, _ = req(img.get("href"), "HEAD")
        if st != 200:
            (problems if st else notes).append(f"cover image {img.get('href')}: {st or 'unreachable from here'}")
    items = ch.findall("item")
    guids, urls = {}, {}
    for it in items:
        title = it.findtext("title", "?")
        g = it.findtext("guid")
        if not g:
            problems.append(f"{title}: no guid")
        elif g in guids:
            problems.append(f"{title}: guid {g} repeats {guids[g]}")
        guids[g] = title
        enc = it.find("enclosure")
        if enc is None:
            problems.append(f"{title}: no enclosure (no audio)")
            continue
        url, length = direct(enc.get("url")), int(enc.get("length") or 0)
        if url in urls:
            problems.append(f"{title}: same audio as {urls[url]}")
        urls[url] = title
        st, h = req(url, "HEAD")
        if st != 200:
            problems.append(f"{title}: HEAD {url} -> {st or h}")
            continue
        got = int(h.get("Content-Length") or -1)
        if got != length:
            problems.append(f"{title}: feed says {length} bytes, server has {got}")
        st, h = req(url, "GET", {"Range": "bytes=0-1"})
        if st != 206:
            problems.append(f"{title}: byte-range request -> {st} (expected 206)")
        for tag in ("podcast:chapters", "podcast:transcript"):
            el = it.find(tag, NS)
            if el is not None:
                st, _ = req(el.get("url"), "HEAD")
                if st and st != 200:
                    problems.append(f"{title}: {tag} {el.get('url')} -> {st}")
                elif not st:
                    notes.append(f"{tag} files not reachable from here; not checked")
    print(f"{len(items)} episodes checked.")
    for n in sorted(set(notes)):
        print("note:", n)
    for p in problems:
        print("PROBLEM:", p)
    if problems:
        sys.exit(1)
    print("All good.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
