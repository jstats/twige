# Twige — Review Notes & Actionable Recommendations (21 Nov 2026)

Comprehensive review of **Twige** (`jstats/twige`, inspected at commit `ef9a6d2`) across **Aesthetics**, **Content**, and **Functionality**, including concrete file-level notes and agreed improvement priorities for the next implementation pass.

---

## 1. Summary of Agreed Next-Pass Priorities

1. **Aesthetics & Visual Polish:** Preserve the calm, distraction-free adult palette (`#0F5257` deep teal, `#F2A65A` warm orange, `#FDF3EB` warm sand, zero mascots/points/confetti) while adding clean monochrome SVG icons, segmented controls, and offline font reliability.
2. **Kinyarwanda (`rw`) Support:** Fill missing Kinyarwanda dialogue translations, vocabulary glosses, grammar explanations, and practice feedback.
3. **Optional Kiswahili Device Speech Fallback:** Add an opt-in setting to try the device's `sw` / `sw-KE` Web Speech voice (labeled clearly as a draft device voice) instead of leaving dead audio buttons on Kiswahili lessons.
4. **Lesson Picker & Replay:** Allow the learner to pick, preview, or replay any of the 5 lessons in Unit 1 (and jump directly from Progress "I can…" cards).
5. **Interactive Practice Variety:** Implement interactive `order` (tap word chips in sequence), `gap` (type missing word), and `fix` (correct an underlined mistake) exercises alongside existing `choice` items.

---

## 2. Aesthetics & Visual Design Notes

### What Works Well
- **Respectful adult tone:** Calm color tokens (`#0F5257`, `#F2A65A`, `#FDF3EB`, `#F7F9F9`), crisp 16px+ body typography, and generous 44–48px touch targets (`src/style.css`).
- **Clear progression indicator:** 6-segment lesson step bar and clean card contrast ratios (with `prefers-reduced-motion` support).

### Issues & Opportunities
- **Plain text navigation & buttons (`src/app.js`, `src/style.css`):** Bottom navigation (`Today`, `Review`, `Phrasebook`, `Progress`) and key controls (`Play`, `Slower`, `Record`, `Save`) have no icons. Adding lightweight 20px inline monochrome SVG icons (`stroke="currentColor"`) improves mobile scannability without breaking the adult calm style.
- **Segmented control mismatch (`docs/design/Today.dc.html` vs. `src/app.js`):** The design canvas specifies an elevated pill segmented switcher for `English | Kiswahili`, whereas `src/app.js` renders two separate buttons. Matching the segmented track adds polish and reduces visual weight.
- **Nav active border shift (`src/style.css`):** `.nav a.active` adds `border-top: 3px solid #0F5257` while inactive links have no top border, shifting the active label slightly downward. Reserve `border-top: 3px solid transparent` on `.nav a`.
- **Uniform dialogue bubbles (`src/style.css` vs. `docs/design/Lesson.dc.html`):** Chat bubbles use symmetric `15px` corners instead of directional speech-tail corners (`16px 16px 16px 4px` vs. `16px 16px 4px 16px`).
- **Google Font breaks offline (`src/style.css`, `sw.js`):** `src/style.css` loads `Plus Jakarta Sans` via `@import url('https://fonts.googleapis.com/...')`, which `sw.js` explicitly skips (`url.origin !== location.origin`). When offline, the font drops abruptly to system fallback. Self-hosting `.woff2` font files (cached in `sw.js`) or dropping the external `@import` fixes offline consistency and Lighthouse performance.
- **Layout jump on status banners (`src/app.js:436`):** Prepending `.feedback` inside `<main>` shifts all content below it downward when triggered. A fixed/dismissible top notice or bottom toast above `.nav` avoids layout shift.

---

## 3. Content & Curriculum Notes

### What Works Well
- **Grounded, practical topics (`content/en/unit-01.json`, `content/sw/unit-01.json`):** Realistic Nairobi scenarios (Mombasa Road traffic, office introductions, booking appointments, polite matatu directions) with French glosses and real example sentences.
- **Level Check design (`content/levelcheck/en.json`):** Solid 30-item bank (6 per scored skill ordered `A1 -> B2`, plus 3 speaking and 3 writing prompts) with fair two-wrong early stop logic.

### Issues & Opportunities
- **Kinyarwanda (`rw`) content is ~99% missing:** Only 1 string in the entire content folder (`sw-u01-l03` `pattern.compare.rw`) has Kinyarwanda. Selecting `Ikinyarwanda` in Settings triggers constant fallback notices to French/English across all dialogue lines, grammar explanations, and practice feedback.
- **Zero exercise type diversity (`content/en/unit-01.json`, `content/sw/unit-01.json`):** Although `docs/BUILD_BRIEF.md` calls for `choice`, `gap fill`, `word order`, and `fix the sentence`, **all 60 practice items (30 EN + 30 SW)** are currently `"type": "choice"`. Adding `order`, `gap`, and `fix` items will significantly strengthen active recall.
- **English Lesson 5 (`en-u01-l05`, "Writing a short work email"):** Currently has only 2 short bubbles (`Email from Miriam` and `You`) shown in the chat bubble layout. Formatting email exchanges cleanly (subject/greeting/body/sign-off) or adding an extra follow-up reply makes Step 1 feel natural.
- **English word cards force French (`src/app.js:455`):** `wordCard(w, "en")` builds `${w.fr} — ${w.meaning}` even when `state.explain === "en"`, showing French text to learners who selected English explanations (and ignores `w.rw` when `state.explain === "rw"`).

---

## 4. Functionality & Reliability Notes

### Bugs & UX Gaps Found
1. **Sequential Lesson Lock (`src/app.js:53`):**
   `const current = () => lessons()[(state.completed[state.language] || []).length % lessons().length];`
   There is no UI to select or replay an earlier lesson, pick a lesson out of order, or launch a lesson directly from Progress `"I can…"` cards. After finishing Lesson 5, `% 5` wraps silently back to Lesson 1.
2. **Recording wipes unsaved typed text (`src/app.js:299, 405, 592–600`):**
   In Lesson Step 6 (`Use it`, `#use-answer`) and Weekly Task (`#task-answer`), typing text and then tapping **Record** or **Stop recording** invokes `render()`, which rebuilds `$.innerHTML` and **erases whatever the learner typed**. Draft text must be captured in state before re-rendering.
3. **Dead audio buttons on Kiswahili Dialogue (`src/app.js:259, 523`, `src/speech.js:12`):**
   Lesson Step 0 renders `Play` and `Slower` buttons for Kiswahili even though clicking either only displays `"Kiswahili audio will be added after a fluent speaker records it."`, and `speak()` hard-blocks `lang === "sw"`. Either hide/replace those buttons when disabled or provide an opt-in **Try device Kiswahili voice** toggle (`sw-KE` / `sw`) when the browser has a compatible voice.
4. **Unused Recall Input on Review Screen (`src/app.js:359–361, 571–576`):**
   `reviewScreen()` displays `<input id="recall">`, but tapping **Show the answer** never reads, compares, or displays what the learner typed. Wiring `compareWords(item.answer, recallVal)` on reveal (without a numeric score) plus a **Listen** button for English cards makes review active instead of passive.
5. **Incomplete UI i18n (`src/app.js:35–40`):**
   `i18n` only translates 5 navigation/settings keys (`today`, `review`, `phrasebook`, `progress`, `settings`). All screen headings, buttons, and prompts remain English when `fr` or `rw` is chosen.
6. **SpeechRecognition sync-throw & cleanup (`src/speech.js:53–70`):**
   `r.start()` is not wrapped in `try/catch`, and timeouts aren't cleared on early `onresult`/`onerror`. Also, `listen()` should avoid hanging if recognition stops immediately without firing `onerror`.
7. **Outdated Auth Notes in `README.md`:**
   `README.md` still refers to **email-link sign-in** in two places, whereas commit `ef9a6d2` migrated authentication to **email and password** (`passwordAuth`) so iOS Home Screen PWAs retain session storage cleanly. Note also `docs/BUILD_BRIEF.md` vs `src/app.js` alignment and ensure Firestore rules (`firestore.rules`) are deployed to Firebase (`firebase deploy --only firestore:rules --project twige-learning`).

---

## 5. Claude review of Gemini's implementation (21 Nov 2026, after commit 8e76385)

Checked: all tests pass (20); full lesson run in a phone-sized browser with no page errors; new `order`, `gap` and `fix` exercises mark correctly; per-learner storage, sign-out and sync merge read through.

Fixed in this pass:
- **Kinyarwanda is AI-written and unchecked.** Settings and each lesson now show "Ikinyarwanda: draft" when Kinyarwanda explanations are on. The learner is a native speaker: her notes on wrong sentences are the review.
- **One wrong Kinyarwanda explanation:** `en-u01-l03`, "I'm not sure ____ to write here" had feedback about do-questions; corrected.
- **Sign-in could hide earlier work:** signing in to an existing account on a device with guest progress left that progress in the guest slot. The app now asks whether to add this device's lessons to the account.

Still open:
- Kinyarwanda and Kiswahili need a fluent-speaker check. Known weak spots: grammar terms ("indagi" for present tense), "Duba dufunguye" in `en-u01-l03`, and the mixed "saa 2 p.m." in `en-u01-l05`.
- `en-u01-l03` has the same sentence as both a choice and a gap item; replace one when content is next edited.
- Multi-learner accounts were added beyond the brief (one learner). Harmless, but keep the interface simple for her.


---

## 6. Reading feedback verification (22 Nov 2026, branch `reading-feedback-wip`)

### Tested & Passed
- **Unit tests & syntax checks (`node --test`, 25/25 passing):** Added `tests/pronounce.test.js` covering `summarise()` across clear words, `Mispronunciation`, low-score words below `UNCLEAR_BELOW`, `Omission`, `Insertion`, fluency smoothness, failed recognition statuses (`NoMatch`, `InitialSilenceTimeout`, `null`), non-exposure of numeric Azure scores, `encodeWav()` 16 kHz mono PCM output, and `/api/pronounce` health/auth boundary checks without leaking `AZURE_SPEECH_KEY`.
- **Browser & WAV compatibility hardening:** Updated `src/wav.js` with callback/Promise `decodeAudioData`, `webkitOfflineAudioContext` fallback, and a pure-JS mono 16 kHz linear resampler fallback for Safari/Android Chrome WebViews; updated `netlify/functions/pronounce.mjs` to validate `AZURE_SPEECH_REGION` format and catch network/region fetch errors explicitly without exposing credentials.
- **Service Worker (`sw.js`):** Added `/src/wav.js` to `ASSETS` and bumped `CACHE` to `twige-v7`.
- **Signed-out guard check (`src/app.js`):** Verified `check-pron:read` and `check-pron:sentence` render `"Sign in (Settings) to use reading feedback."` when `user` is signed out, before requiring a recording or network call.

### Pending Live Checks (Branch Held From `main` Merge)
- **Netlify Deploy Preview (`GET /api/pronounce?health=1`):** `reading-feedback-wip--twige-learning.netlify.app` returned 404 (Netlify branch deploys are not active for non-`main` branches and PAT lacks PR creation scope to trigger a PR preview). Enable branch deploys or open a PR for `reading-feedback-wip`, verify `keyValid: true` at `/api/pronounce?health=1`, and test live mic recording + feedback on iPhone Safari and Android Chrome before merging into `main`.


---

## 7. Reading practice feature (22 Nov 2026, branch `reading-practice`)

### Built
- **Content (`content/en/reading.json`):** Added 12 adult Nairobi life and work passages in British spelling (4 `A2` present simple/continuous, 4 `A2+` past simple/`will`/`going to`, 4 `B1` present perfect), each with 5 sentences of 9–11 words and no real people or brand names.
- **Part splitter & state (`src/reading.js`, `src/app.js`):** Splits passages into 1–2 sentence parts of at most 25 words via `splitPassage()`, reuses `speak()`, recording, `pronBox()`, and `check-pron:passage` (`/api/pronounce`), enqueues unclear words into review, and stores score-free summaries in `state.reading`.
- **UI & offline cache (`src/app.js`, `src/style.css`, `sw.js`):** Added a **Reading practice** card on Today, a 5-item bottom navigation bar (`Today`, `Reading`, `Review`, `Phrases`, `Progress`), level-grouped **Reading** list, and step-by-step **Passage** screen with an end-of-passage whole-text word-result view. Added `/content/en/reading.json` and `/src/reading.js` to `ASSETS` and bumped `CACHE` to `twige-v8`.

### Tested & Passed
- `node --check` passed on all `src/*.js`, `sw.js`, and `netlify/functions/pronounce.mjs`.
- `node --test` passed **29/29** tests, including `tests/reading.test.js` validating the 12 passages (4 `A2`, 4 `A2+`, 4 `B1`), unique IDs, sentence lengths (6–18 words), <= 25-word part splitting, score-free `compactReadingResult`, and `mergeState` preservation of `state.reading`.
- Action-handler parity check confirmed zero unhandled `data-action` attributes in `src/app.js`, and `git diff` confirmed `src/speech.js`, `netlify/functions/pronounce.mjs`, `src/sync.js`, `src/srs.js`, `src/levelcheck.js`, and existing lesson/level-check JSON files were untouched.


---

## 8. Grammar basics feature (12 Dec 2026, branch `grammar`)

### Built
- **Content (`content/en/grammar.json`):** Added all 22 topics in section 3 order across 4 groups (`Tenses`, `Small words: prepositions`, `Articles and nouns`, `Building sentences`), with `reviewed: false`, British spelling, adult Nairobi life & work examples, optional HTML/CSS timelines and tables, French/Kinyarwanda traps (covering all section 5 traps), 8 mixed practice items (`choice`, `gap`, `order`, `fix`) per topic with `en`/`fr`/`rw` feedback, `speak` sentences, and `useIt` free-writing prompts.
- **Pure grammar helpers (`src/grammar.js`):** Added `TOPIC_ORDER`, `topicState()`, `nextTopic()`, `markTopicProgress()`, `mergeGrammarState()`, and `grammarWeakTopics()`.
- **Sync & SRS (`src/store.js`, `src/sync.js`, `src/srs.js`):** Added `state.grammar` to initial/normalized state and `mergeState()` so cross-device progress is preserved; preserved `source: "grammar:<topic id>"` in `srs.add()` so Progress surfaces grammar topics with items in Review.
- **UI & navigation (`src/app.js`, `src/style.css`):**
  - Updated the 5-item bottom navigation to `Today`, `Reading`, `Grammar`, `Review`, `Progress`, and moved `My phrasebook` into `Progress`.
  - Added the `Grammar: next topic` card on `Today`.
  - Added the grouped `Grammar` list screen (any topic can be opened/replayed in any order, plus a direct `Guide` button for the offline cheat-sheet view).
  - Added the 5-step `Grammar topic` screen (`Rule`, `Trap`, `Practise`, `Say it`, `Use it`) reusing `renderPracticeStep()`, `speak()`, `record()`, `playback()`, and `check-pron:grammar`.
  - Linked Unit 1 lesson patterns (`en-u01-l01`, `l02`, `l04`, `l05` in `content/en/unit-01.json`) to their matching grammar topics with a `See the full rule in Grammar` button.
- **Offline cache (`sw.js`):** Added `/src/grammar.js` and `/content/en/grammar.json` to `ASSETS` and bumped `CACHE` to `twige-v9`.

### Tested & Passed
- `node --check` passed on `src/app.js`, `src/grammar.js`, `src/sync.js`, `src/store.js`, `src/srs.js`, and `sw.js`.
- `node --test` passed **35/35** tests, including 5 new tests in `tests/grammar.test.js` validating all 22 topics, section 3 ordering, all 4 practice types per topic, `Unit 1` `grammarTopic` links, `topicState`/`nextTopic` transitions, `mergeState` preservation of `state.grammar`, and `source: "grammar:<topic id>"` in SRS/Progress.

### Notes for Claude's review
- **Kinyarwanda (`rw`) strings:** All `rule.rw`, `trap.rw`, and `feedback.rw` strings in `content/en/grammar.json` are AI-written (`"reviewed": false` at top level, and the app shows `"Ikinyarwanda: draft"` when Kinyarwanda explanations are selected). Please review grammar terminology in `rw` (e.g. `indagi`, `past participle`).
- **Topic 10 (`g-tense-map`):** Included 8 mixed review practice items, `speak`, and `useIt` alongside the timeline and summary table so all 22 topics share one uniform schema; please confirm if you prefer `g-tense-map` to remain practiceable or be guide-only.
- **Unit 1 lesson 3 (`polite requests`):** Left without a `grammarTopic` link because modals (`can`, `could`, `should`, `must`) are scheduled for a later round.
- **Branch status:** Changes are on local branch `grammar` (not pushed to `main` yet, per Netlify credit rule).

---

## 9. Claude review of Grammar basics (12 Dec 2026, branch `grammar-basics`)

Checked: all 35 tests pass; every topic's rule, trap, examples and all 176 practice items read through in English (and the French traps spot-checked); phone-sized browser run as a guest: Today card, Grammar list (22 topics, 4 groups), topic steps, Guide view, and a wrong answer showing feedback and "This will come back in your review"; no page errors. Lesson picker (pick or replay Unit 1 lessons) is present.

Fixed in this pass:
- `g-prep-phrases`: "walk on foot" (repeats itself) → "go the last part on foot" (example and speak line).
- `g-countable-uncountable`: *news* ends in -s but is singular, so it no longer appears in the "never add -s" list; the rule now says so (en and fr). Removed *work* from the uncountable list (the plural *works* exists).
- `g-articles`: feedback "Singular jobs always need a/an" → "Saying what job someone does needs a/an".
- `g-present-perfect`: clearer trap wording for *yet* in negatives and questions.

Still open:
- All Kinyarwanda (`rw`) text is AI-written and shows "draft"; her notes on wrong sentences are the review.
- `g-tense-map` keeps its practice items (fine as a mixed review).
- Unit 1 lesson 3 has no grammar link until modals are added in a later round.
