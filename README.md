# #112 Text to Speech — Intermediate

Type text and hear it spoken by your browser's built-in voices — one offline HTML file.

## Features
- Uses the Web Speech API (`speechSynthesis`): voice picker (all voices your browser/OS provides), rate 0.5–2×, pitch 0–2, volume.
- Speak now or add to a queue; queue items play in order and can be removed.
- Pause / Resume / Stop controls.
- Word highlighting while speaking (uses boundary events where the browser provides them; otherwise the whole text highlights at the end).
- Character/word counter, saved phrases in localStorage, validation (empty text, 2000-char limit).
- Graceful message if `speechSynthesis` is unavailable in the browser.

## Run
Open `index.html` in any modern browser (works from `file://`). Voices come from your device — no network needed, though some browsers' voices may be cloud-backed by the browser itself.

## Tech
Vanilla HTML/CSS/JavaScript, Web Speech API, localStorage.

## Limits
- Voice quality/availability depends entirely on the browser and OS.
- Word-boundary highlighting is not supported by every voice/browser.
- Very long texts are capped at 2000 characters per queue item for reliability.

Built by MITHAIGHAR TOUFIQ
