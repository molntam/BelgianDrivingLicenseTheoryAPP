# Drive B — Belgian Theory Companion

A personal, visual learning platform for the Belgian category B theory exam, tailored to a Flemish exam near Turnhout / Geel.

- 45 lessons in 9 sections: the original 31 SourceBook lessons plus 14 researched lessons on reading pictures, police gestures, emergency signals, hazards, forms, documents, fuels, emissions and destination signs.
- 149 study cards with worked examples, a change to compare, captioned pictures you can enlarge, rule notes, narration and recall checks. The worked examples and visual selections live in `scripts/study-card-examples.txt`.
- 35 extracted book images and 39 reusable internet images, with page credits or author/source/licence attribution.
- A searchable **Signs & road markings** learning page: 345 local Wegcode illustrations in 299 contextual cards, with English/Dutch titles, explanations and reminders for every card, original Dutch source text, category and lesson filters, and article links. Historical sign models are labelled separately.
- 359 original English/Dutch questions, including 204 picture questions and 124 new visual-context scenarios. Every practice-test and exam question has an image; text-only legacy questions remain available for lesson recall.
- Original local scene diagrams include police arm positions, blue lights versus siren, oncoming vehicles, hidden hazards, accident forms, fuel labels and motorway route boards. Images enlarge for inspection. After answering, new scenarios explain the decisive picture clue and each answer choice.
- More plausible wrong answers, with paired English/Dutch options shuffled for each quiz, exam and recall check.
- Picture quizzes by section and topic, adjustable quiz length, topic performance and missed-picture review.
- A dedicated **Read Dutch. Hear only English.** section under Practice: Dutch questions and options on screen; only the matching English question and choices are spoken. Choose untimed practice or a timed 50-question round.
- A 50-question simulation with image-only questions, 15 seconds after narration and a 41/50 threshold. Wrong major/speed answers cost five; unanswered questions cost one. The separate Dutch-then-English mode follows the official translation sequence; English-only narration is a training mode.
- Selectable 5–20 minute study sessions, focus mode, keyboard answer shortcuts and reduced-motion support.
- Browser-local progress and lesson position, plus JSON backup export/import. No database, API key or server application.

## Run locally

Open the existing repository-root `index.html` (or `dist/index.html`) in your browser for offline study. All images and course data are local. Windows speech synthesis supplies the voices; it does not use the separate bundled-MP3 checkout.

```sh
npm start
```

Open `http://localhost:3000`. This is a buildless static site; no dependency installation is needed. Any static host can serve `dist/`.

## Host on GitHub Pages

1. In [repository Settings → Pages](https://github.com/molntam/BelgianDrivingLicenseTheoryAPP/settings/pages), select **Source → Deploy from a branch**, **Branch → main**, **Folder → /(root)**, then **Save**. If those are already selected, keep them.
2. Merge the website changes into `main`. GitHub's built-in **pages build and deployment** publishes the site after each push to `main`.
3. When that deployment succeeds, open [Drive B on GitHub Pages](https://molntam.github.io/BelgianDrivingLicenseTheoryAPP/).

The repository-root `index.html` opens the app in `dist/` automatically, preserving lesson links and query parameters. The root `.nojekyll` tells Pages to serve the committed static files. There is no database, API key, dependency installation or build step. The **Check learning platform** workflow validates content on pushes and pull requests; GitHub's built-in Pages deployment handles publishing.

Relative asset links and hash routes work under the repository URL. Both the root entry URL and the direct `/dist/` URL use the same browser storage, so this fix keeps existing progress available.

The published website is public. Study progress stays in your browser and is not sent to GitHub. When moving from another host or local preview, export your progress from **Progress**, then import the JSON backup on the GitHub Pages site. Browser storage belongs to each origin, so progress does not transfer automatically. Use the same browser to keep studying, and export a backup before clearing browser data.

## Check content

```sh
npm run check
```

Authoring scripts in `scripts/` produce the lesson and question JSON. After editing them:

```sh
node scripts/build.mjs
node scripts/check-content.mjs
node --test scripts/test-option-shuffling.mjs
```

The ordered build generates scene SVGs before merging their credits, then authors questions and compiles the embedded offline data. It uses `python3` by default; set `DRIVE_B_PYTHON` to another Python executable when needed. No package installation is required.

The final checked data is also committed in `dist/`. Update the authoring scripts together with the generated content so future compilation preserves corrections.

The question builder retains the original stable IDs, existing revisions and scenario banks, then appends `scripts/exam-readiness-questions.json`. Edit those authoring files rather than only generated JSON. `scripts/author-exam-scenes.py` renders the accompanying scene specifications; `scripts/exam-scene-assets.json` retains authorship and hashes. Shuffled copies keep English/Dutch choices and per-choice explanations paired. Saved progress IDs retain their identity.

Internet assets are stored locally in `dist/assets/`; practice does not depend on remote image requests. The three `scripts/internet-*-assets.json` manifests retain authors, Commons file pages, download URLs, licences, checked dates and modification notes. `prepare-internet-assets.py` merges these into the app's image credits and records SHA-256 hashes. Image credits appear after answering and in **Book & sources**; wrong-answer reviews retain the scene. See `docs/visual-scenarios-2026-10-11.md` for coverage and review notes.

The visual guide uses the regulation illustrations from [Wegcode's consolidated road code](https://www.wegcode.be/nl/regelgeving/1975120109~hra8v386pu). `scripts/import-wegcode.py` imports their contextual Dutch wording and original image files. Its cached HTML snapshot is in `.openai/wegcode-source.html`; use `--refresh` for a new source fetch. The complete imported catalogue is `dist/wegcode-visuals-raw.json`, and `scripts/wegcode-assets.json` records the individual source URLs, rights notes and hashes. Edit `scripts/author-wegcode-learning.py` or the supplemental `scripts/wegcode-learning-{signs,information,rules}.json` files for bilingual study explanations, then run the authoring and compilation steps above. The build requires complete bilingual notes for every imported card. See `docs/wegcode-visual-guide-2026-10-11.md` for coverage and source details.

## Sources and limits

The original course was checked on **1 October 2026**. The targeted visual-exam expansion and corrections were researched on **31 October 2026**, using Belgian authorities and direct technical sources. See [the dated research and distinctions](docs/research-exam-readiness-2026-10-31.md), `docs/research.md`, `docs/sourcebook-map.md` and **Book & sources**. The later date does not claim a fresh line-by-line legal audit of every retained card.

The 130 added scenarios were checked on **11 October 2026**. Each records its rule reference, source URL, checked date and scoring reason. Source links appear after answering, so you can verify the explanation. The bank remains original practice material; its difficulty and topic distribution are not calibrated to the official exam. Use unfamiliar questions on [Mijn rijbewijs B](https://www.mijnrijbewijsb.be/studeren/) as an additional readiness check.

The SourceBook's PDF metadata dates to August 2022. The new road code is scheduled for **1 June 2027**; this version teaches the rules currently in force and does not automatically refresh them. Check official sources again before an exam after that date.

The simulator uses original practice questions and device-provided speech synthesis, not official recordings or the official exam bank. Browser language voices must be available. Its sound test and timed text fallback make the limitation visible. The real translated exam keeps written questions in Dutch and reads Dutch before the chosen translation. English study quizzes deliberately show English.

If English lessons work but Dutch-first exam audio fails, check that your browser has a Dutch speech voice. On Windows 11, open **Settings → Time & language → Speech → Manage voices → Add voices**, add Dutch or Flemish (Belgian Dutch), then fully restart the browser and run **Test selected audio** in the simulator. See [Microsoft's voice setup guide](https://support.microsoft.com/en-us/accessibility/windows/narrator/appendix-a-supported-languages-and-voices). You can choose **English only** or **Timed English text** while Dutch audio is unavailable.

The sound test follows the selected mode. Audio waits briefly for browser voices to load, reports missing voices and playback failures separately, and reads long passages in shorter segments. The 15-second exam countdown begins only after every narration segment ends. A failed audio question stays paused until you retry or choose timed text.

Progress is saved under `drive-b-progress-v1` in localStorage on the current origin. Clearing site data removes it; export a backup to transfer it. An unfinished quiz is not saved as a completed result.

## Validation

Content integrity checks validate all 45 lessons and 149 cards, source and chapter links, bilingual options, correct-answer indices, unique IDs, scene metadata and local image hashes. Regression tests exercise shuffled bilingual choices and explanations, image-only test selection, Dutch-screen/English-only speech sequencing, delayed timer start, scoring and progress for four-card lessons. Actual voice availability and sound depend on the device; use the built-in sound test.

`npm run check` also verifies that compiled lessons, questions, image credits and visual-guide data match their authoring files; every lesson has scenario coverage; and imported sign explanations remain complete. The same checks work directly with the two Node commands above when npm is not on the Windows path.

The optional WebMCP navigation/progress tools are feature-detected. This environment had no native WebMCP browser implementation, so native registration validation was unavailable; ordinary browser study functions do not depend on it.
