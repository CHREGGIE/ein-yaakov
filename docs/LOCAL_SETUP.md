# Running the weekly show on Greg's Windows computer (ALIEN)

Cloud sessions can't write to Greg's Dropbox, so the weekly run can happen in a Claude Code
session on ALIEN instead. A local session saves straight into the Dropbox folder, and Dropbox syncs it.

## Paths

- Repo: `C:\Users\gregg\ein-yaakov` (keep it **out of** Dropbox: `node_modules` and `.next` must not sync).
- Archive: `C:\Users\gregg\Dropbox\Ein Yaakov Shiur`
  - `Podcast audio\<Masechta>\` — season masechtos: `Podcast audio\Kesuvos\Kesuvos-11.mp3`, the same file Greg uploads to R2.
  - `Library audio\<Masechta>\` — library masechtos: `Library audio\Eruvin\Eruvin-08.mp3`.
  - `Shorts\<Masechta> <NN>\` — e.g. `Shorts\Kesuvos 11\`: each `ein-yaakov-<slug>-shortN.mp4`,
    its `-thumbnail.jpg`, and the clip's `.txt` (title, description, tags). Shorts only, no WhatsApp versions.
- Scratch (raw recordings, transcripts, clip work): `C:\Users\gregg\ein-yaakov-work\<masechta>\{raw,out,tx}`
  and `...\clips`. Not in Dropbox, not in git.

## One-time setup

The pipeline scripts are bash, so run them from **Git Bash** (installed with Git for Windows).
On ALIEN, plain `bash` on the PATH is WSL's, not Git Bash: open Git Bash itself, or call
`"C:\Program Files\Git\bin\bash.exe"` explicitly.

1. Install, if missing: Git for Windows, Node 22, Python 3.11+, ffmpeg (a full build with libass and
   libmp3lame, e.g. `winget install Gyan.FFmpeg`). Check `ffmpeg -version`, `node -v`, `python --version`.
2. Clone: `git clone https://github.com/chreggie/ein-yaakov C:/Users/gregg/ein-yaakov`, then
   `git checkout claude/determined-clarke-bi0vun`. **Every push to this branch deploys the live site.**
3. `npm install`, then `npm install --no-save playwright` and `npx playwright install chromium` (the clip
   tool renders frames with it). Playwright isn't in `package.json`, so any later `npm install` or `npm ci`
   removes it: run `npm install --no-save playwright` again afterwards.
4. Python venv for transcription: `python -m venv C:/Users/gregg/ein-yaakov-work/venv` and
   `.../venv/Scripts/pip install faster-whisper numpy`. In the commands below, `$SCRATCH/venv/bin/python`
   becomes `$SCRATCH/venv/Scripts/python` on Windows.
5. Clip assets that are not in git:
   - `assets/clips/music/BPM65_Em_Lush_Full_Mix.wav`: re-download Splice asset
     `6f12658d-455b-43e9-9e1f-8c8b4566e6d1`. The re-download on ALIEN (December 2026) did charge a credit,
     so keep the WAV once you have it.
   - `assets/clips/rnnoise/sh.rnnn`: from
     `https://raw.githubusercontent.com/GregorR/rnnoise-models/master/somnolent-hogwash-2018-09-01/sh.rnnn`.
6. Check it works end to end on a published shiur: download
   `https://audio.einyaakovshiur.com/kesuvos/Kesuvos-11.mp3`, run `pipeline/measure.sh` on it, and run
   `PREVIEW=1` of `pipeline/clips/kesuvos-11.json` clip 1. Run `npx tsc --noEmit && npx next build`.
7. Backfill the archive: copy every published MP3 from `https://audio.einyaakovshiur.com/<masechta>/<Masechta>-NN.mp3`
   (list them from `content/shiurim/*/*.json`; season masechtos go to `Podcast audio\<Masechta>`, library ones to
   `Library audio\<Masechta>`). Kesuvos 11's Shorts are already in Dropbox; older Shorts can be rebuilt from
   `pipeline/clips/*.json` if Greg wants them.

## Each week

Follow `.claude/skills/ein-yaakov-show/SKILL.md` as usual, plus: save the cleaned MP3 and each finished Short
(mp4, thumbnail, txt) into the archive folders above instead of sending them in chat. The rule about R2 is
unchanged: publish only after Greg says the MP3 is in R2, and check its size first.
