# Twige: Grammar basics (tenses, prepositions, articles)

Brief for Antigravity. Written by Claude, 11 December 2026. Owner: Jonesmus. Reviewer: Claude.
Read `docs/BUILD_BRIEF.md` first: its teaching principles, design rules and "no scores" rule all apply here.

## 1. Why

Reading feedback works well, but the learner is missing the **basics of English grammar**: which tense to use, and when to use small words such as *of, to, in, on, at, for, the, a*. Unit 1 teaches one grammar point per situation lesson. That is not enough to build the system in her head. She needs a **Grammar** section she can open at any time, work through in order, and come back to.

Remember who she is: a native speaker of **Kinyarwanda**, fluent in **French**, intermediate in English. Most of her mistakes will come from these two languages. Every topic must name the trap for French or Kinyarwanda speakers where there is one (see section 5).

## 2. What to build

### 2.1 A Grammar section in the app

- Add **Grammar** to the bottom navigation: Today, Reading, Grammar, Review, Progress. Move Phrasebook into Progress or Settings so the bar keeps 5 items.
- **Grammar list screen.** Topics are grouped under headings (Tenses, Small words: prepositions, Articles and nouns, Building sentences). Each topic shows its title, its level (A1, A2, B1), and one state: Not started, Practising, or "I can…" done. She can **open any topic in any order** and **replay** finished ones.
- **Topic screen**, in 5 short steps (about 10 minutes):
  1. **The rule.** One short, clear rule in her explanation language (en, fr or rw), with 3–4 example sentences from adult Nairobi life and work. Example sentences have a Listen button using the existing `speak()`.
  2. **The trap.** "French speakers often say… / In Kinyarwanda… → In English say…" (only when a real trap exists).
  3. **Practice.** 8–12 items using the existing exercise types: `choice`, `gap`, `order`, `fix`. Use the existing marking code in `src/practice.js`. Wrong answers go into Review, exactly as lesson items do now.
  4. **Say it.** 2–3 sentences she records, using the existing reading feedback (`check-pron`) when signed in.
  5. **Use it.** One short free-writing prompt (typed or recorded). It is saved, not marked.
- **Grammar guide.** Each topic also has a short "cheat sheet" view: the rule, a small table or timeline where it helps, and the examples. She can open it from the topic list without doing the practice.
- **Today screen.** Add a card "Grammar: next topic" that suggests the first topic not yet done. It is optional, like the second language.
- **Links from lessons.** Where a Unit 1 lesson's `pattern` matches a grammar topic, show "See the full rule in Grammar" linking to that topic (add a `grammarTopic` id to the pattern).
- **Fix the open lesson problem from REVIEW_NOTES §4.1.** Lessons must also be pickable and replayable, not only reached in order.

### 2.2 Content file

Create `content/en/grammar.json`. Keep content separate from code, as with the units. Shape:

```json
{
  "id": "en-grammar",
  "lang": "en",
  "reviewed": false,
  "groups": [{ "id": "tenses", "title": "Tenses" }],
  "topics": [
    {
      "id": "g-present-simple",
      "group": "tenses",
      "level": "A1",
      "title": "Present simple: habits and facts",
      "canDo": "I can talk about my routine and facts",
      "rule": { "en": "...", "fr": "...", "rw": "..." },
      "table": [["I / you / we / they", "work"], ["he / she / it", "works"]],
      "examples": ["She works at a bank in Upper Hill.", "I take a matatu to town every morning."],
      "trap": { "en": "...", "fr": "...", "rw": "..." },
      "practice": [ { "type": "gap", "prompt": "My husband ____ (work) in Makueni.", "answerText": "works", "feedback": { "en": "...", "fr": "...", "rw": "..." } } ],
      "speak": ["She works at a bank.", "Do you take the bus to work?"],
      "useIt": { "type": "text", "prompt": "Write three sentences about your normal weekday." }
    }
  ]
}
```

`table` and `trap` are optional. `timeline` (optional) can describe a simple past–now–future line for tense topics. Draw it with HTML/CSS, not images.

## 3. Topics for this round (in teaching order)

**Tenses**
1. *be*: am / is / are (and was / were): A1
2. Present simple: habits and facts; *he/she works*; questions and negatives with *do / does*: A1
3. Present continuous: happening now or around now; present simple vs continuous: A1
4. Past simple: regular *-ed*; the 30 most common irregular verbs; questions and negatives with *did* (never *did went*): A2
5. Past continuous: *I was cooking when she called*: A2
6. The future: *will* (decide or promise now) vs *going to* (plan, or something we can see coming) vs present continuous (fixed arrangement): A2
7. Present perfect: *ever / never, just, already, yet*: A2–B1
8. Present perfect vs past simple: finished time (*yesterday, in 2019*) needs the past simple: B1
9. *for, since, ago* with tenses: *I have lived here for five years* (not *I live here since five years*): B1
10. Tense map: one page showing all the tenses above on a timeline, with one example each (guide only, no new rules): review topic

**Small words: prepositions**

11. Time: *at* 8 o'clock / *on* Monday, *on* 5 March / *in* March, *in* 2026, *in* the morning; *at* night, *at* the weekend (British): A1–A2
12. Place: *at* the bank / the bus stop (a point), *in* the office / in Nairobi (inside, a city), *on* the table / on Ngong Road (a surface, a road): A2
13. Movement: *go to* work, *come from* Kigali, *get into / out of* a car, *get on / off* a bus or matatu; *go home* (no *to*): A2
14. *of*: belonging and parts (*the name of the company*, *a cup of tea*, *most of the time*); when English uses *'s* instead (*Grace's phone*, not *the phone of Grace*): A2
15. *to* and *for*: *to* + verb for purpose (*I went to the shop to buy bread*, never *for buy*); *for* + noun (*for my son*, *for lunch*); *for* + time length: A2
16. Verbs with a fixed small word: *listen to, wait for, look for, depend on, pay for, arrive at / in, good at, interested in, married to*. Verbs with **no** small word: *call me, discuss the plan, enter the room, ask him, tell her*: A2–B1
17. Transport and other short phrases: *by bus, by car, on foot*; *in English*; *at home, at work, in hospital*: A2

**Articles and nouns**

18. *a / an / the* / nothing: first mention vs already known; *a* job, *an* hour; general ideas take **no article** (*Life is hard*, *Children need sleep*), not *The life*: A1–A2
19. Countable and uncountable: *information, advice, news, money, furniture, luggage, homework* have no plural; *much / many, a little / a few, some / any*: A2

**Building sentences**

20. Questions: word order and *do / does / did*: *Where do you work?*, *What time does the shop open?*; questions with *be*: A1–A2
21. *he / she, his / her*: English chooses by the person, not by the noun (see traps): A1
22. Negatives: *don't / doesn't / didn't / isn't*, and only one negative in a sentence: A1–A2

Later rounds (not now): conditionals, modals (*can, should, must, have to*), comparatives, *make / do*, *say / tell*, reported speech, the passive.

## 4. Writing rules for the content

- **Never teach a rule that is only sometimes true** (BUILD_BRIEF principle 6). If a rule has exceptions she will meet, say "usually" and give the common exception. If unsure, leave it out and flag it in `docs/REVIEW_NOTES.md` for Claude.
- British spelling and usage, to match the reading passages (*at the weekend*, *in hospital*, *flat*, *programme*). Where American English differs and she will hear it, note it once.
- Every example sentence comes from adult life in Nairobi: home, children's school, the market, matatus, the bank, the clinic, a job interview, an office, WhatsApp messages. Use no real people or brand names, and no cooking-only content (she is an all-round adult learner).
- Explanations are short: at most 3 sentences for the rule. Show, don't lecture.
- `fr` explanations must be natural French. `rw` explanations are AI-written: keep `"reviewed": false`, and the app shows "Ikinyarwanda: draft" as it does now.
- Practice: at least 8 items per topic, with at least one `gap`, one `choice`, one `order` and one `fix`. `fix` items should use the real mistakes from section 5. Every item has `feedback.en` and `feedback.rw` (and `feedback.fr`). Choice options have no duplicates, and wrong options must be mistakes a learner really makes, not nonsense.
- No scores or percentages anywhere. Progress is "I can…" statements, as elsewhere.

## 5. Traps to cover (from French and Kinyarwanda)

Use these in the `trap` text and in `fix` items:

- **he / she / his / her.** Kinyarwanda does not mark he and she differently, so learners often mix *he* and *she*. French *son / sa* agrees with the object, so French speakers say *his* for a woman's things (*Grace lost his phone*). In English: *Grace lost **her** phone*.
- **for / since / depuis.** *J'habite ici depuis cinq ans* → *I **have lived** here **for** five years*, not *I live here since five years*.
- **Present for the future after when / as soon as / if.** *Quand j'arriverai* → *When I **arrive***, not *When I will arrive*. This is already taught in Unit 1 lesson 1; reuse that example.
- **Articles for general ideas.** *La vie est dure* → *Life is hard*; *J'aime le thé* → *I like tea*. Kinyarwanda has no articles, so *a / the* are easy to drop: *She is ~~a~~ nurse* → *She is **a** nurse*.
- **Uncountable nouns.** *Des informations, des conseils* → *some information, some advice* (never *informations, advices*).
- **Purpose.** *Pour acheter* → *to buy*, never *for buy* or *for to buy*.
- **No preposition in English.** *Téléphoner à quelqu'un* → *call someone*; *discuter de* → *discuss the plan*; *entrer dans* → *enter the room*; *demander à* → *ask him*.
- **Preposition needed in English.** *Écouter la radio* → *listen **to** the radio*; *attendre le bus* → *wait **for** the bus*; *chercher* → *look **for***; *payer le repas* → *pay **for** the meal*.
- **Tense choice.** French *passé composé* is often the English **past simple**: *J'ai vu Grace hier* → *I **saw** Grace yesterday*, not *I have seen Grace yesterday*.
- **Questions.** *Où tu travailles ?* → *Where **do you work**?*, not *Where you work?*
- **Third person -s.** *She work* → *She work**s***.
- **Age and feelings with be.** *J'ai 35 ans / j'ai faim* → *I **am** 35 / I **am** hungry*.

## 6. Code changes

- `src/grammar.js` (new): loads topics, computes topic state, chooses "next topic", and holds the pure helpers. Unit-test it.
- `src/app.js`: Grammar list, topic screen (5 steps), guide view, Today card, the links from lesson patterns, and the lesson picker fix. Reuse `practice.js`, `speak()`, recording and `pronBox()`. Do not copy them.
- **Review:** grammar mistakes enter the existing SRS queue with a `source: "grammar:<topic id>"` tag, so Progress can show which topics need more work.
- **Sync:** store grammar progress in `state.grammar` and make sure `mergeState` in `src/sync.js` keeps it from both devices (as was done for `state.reading`).
- **i18n:** new interface words go through `tr()` with en / fr / rw strings.
- **Offline:** add `/content/en/grammar.json` and `/src/grammar.js` to `ASSETS` in `sw.js` and bump `CACHE`.
- **Netlify credits are limited.** Work on a branch, run everything locally, and push to `main` only once, when ready. Commits that only change docs should include `[skip netlify]` in the message.

## 7. Tests (`node --test`, all must pass)

- `tests/grammar.test.js`:
  - every topic has id, group, level, title, canDo, rule.en, rule.fr, rule.rw, at least 3 examples, at least 8 practice items with all four types, and speak and useIt;
  - all ids are unique;
  - choice answers are valid with no duplicate options;
  - `gap` prompts contain `____`;
  - `fix` has `wrong !== answerText`;
  - every item has `feedback.en` and `feedback.rw`;
  - topic order matches section 3;
  - pattern `grammarTopic` links point to real topics.
- State tests: topic state moves Not started → Practising → done; "next topic" skips done topics; `mergeState` keeps `state.grammar` from both sides.
- Existing tests stay green.

## 8. Done means

- The Grammar tab shows all 22 topics in 4 groups; any topic can be opened and replayed; the guide view works offline.
- A wrong grammar answer appears in the next day's Review.
- Progress on the phone appears on the laptop after sign-in.
- Unit 1 lesson patterns link to the matching topic, and lessons can be picked and replayed.
- No scores anywhere. Kinyarwanda shows "draft".
- All tests pass. Lighthouse accessibility still passes (16 px text, 44 px targets, 4.5:1 contrast).
- `docs/REVIEW_NOTES.md` has a new section listing what was built, what was tested, and any rule you were unsure of.

**Then stop and hand over to Claude for review before merging.** Claude checks every rule and example for correctness. The owner's wife then uses it for a week before the next round of topics.
