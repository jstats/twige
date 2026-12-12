import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { TOPIC_ORDER, topicState, nextTopic, markTopicProgress, grammarWeakTopics } from "../src/grammar.js";
import { mergeState } from "../src/sync.js";
import { initial } from "../src/store.js";
import { add } from "../src/srs.js";

const grammar = JSON.parse(fs.readFileSync(new URL("../content/en/grammar.json", import.meta.url), "utf8"));
const unitEn = JSON.parse(fs.readFileSync(new URL("../content/en/unit-01.json", import.meta.url), "utf8"));

test("content/en/grammar.json has all 22 topics in section 3 order with valid structure", () => {
  assert.equal(grammar.id, "en-grammar");
  assert.equal(grammar.lang, "en");
  assert.equal(grammar.reviewed, false);
  assert.deepEqual(
    grammar.groups.map((g) => g.id),
    ["tenses", "prepositions", "articles", "sentences"],
  );
  assert.equal(grammar.topics.length, 22);
  assert.deepEqual(
    grammar.topics.map((t) => t.id),
    TOPIC_ORDER,
  );

  const ids = new Set();
  const groupIds = new Set(grammar.groups.map((g) => g.id));

  for (const t of grammar.topics) {
    assert.ok(t.id && !ids.has(t.id), `duplicate or empty id: ${t.id}`);
    ids.add(t.id);
    assert.ok(groupIds.has(t.group), `unknown group on ${t.id}: ${t.group}`);
    assert.ok(t.level && t.title && t.canDo, `missing metadata on ${t.id}`);
    assert.ok(t.rule?.en && t.rule?.fr && t.rule?.rw, `rule en/fr/rw required on ${t.id}`);
    assert.ok(Array.isArray(t.examples) && t.examples.length >= 3, `${t.id} needs >= 3 examples`);
    assert.ok(Array.isArray(t.speak) && t.speak.length >= 2, `${t.id} needs >= 2 speak sentences`);
    assert.ok(t.useIt?.prompt, `${t.id} needs useIt prompt`);

    assert.ok(Array.isArray(t.practice) && t.practice.length >= 8, `${t.id} needs >= 8 practice items`);
    const types = new Set(t.practice.map((q) => q.type));
    assert.ok(
      types.has("choice") && types.has("gap") && types.has("order") && types.has("fix"),
      `${t.id} must include choice, gap, order, and fix`,
    );

    for (const q of t.practice) {
      assert.ok(q.prompt, `missing prompt in ${t.id}`);
      assert.ok(q.feedback?.en && q.feedback?.fr && q.feedback?.rw, `missing feedback en/fr/rw in ${t.id}: ${q.prompt}`);
      if (q.type === "choice") {
        assert.ok(Array.isArray(q.options) && q.options.length >= 3, `choice needs >= 3 options: ${q.prompt}`);
        assert.ok(q.options[q.answer] !== undefined, `invalid choice answer index: ${q.prompt}`);
        assert.equal(new Set(q.options).size, q.options.length, `duplicate choice options: ${q.prompt}`);
      } else if (q.type === "gap") {
        assert.ok(q.prompt.includes("____") && q.answerText, `gap needs ____ and answerText: ${q.prompt}`);
      } else if (q.type === "order") {
        assert.ok(Array.isArray(q.chips) && q.chips.length >= 2 && q.answerText, `order needs chips and answerText: ${q.prompt}`);
      } else if (q.type === "fix") {
        assert.ok(q.wrong && q.answerText && q.wrong !== q.answerText, `fix needs wrong !== answerText: ${q.prompt}`);
      } else {
        assert.fail(`unexpected practice type ${q.type} in ${t.id}`);
      }
    }
  }
});

test("Unit 1 lesson pattern grammarTopic links point to real topics", () => {
  const topicIds = new Set(grammar.topics.map((t) => t.id));
  const linked = unitEn.lessons.map((l) => l.pattern?.grammarTopic).filter(Boolean);
  assert.ok(linked.length >= 3, "expected Unit 1 lessons to link to grammar topics");
  for (const id of linked) {
    assert.ok(topicIds.has(id), `unknown grammarTopic link: ${id}`);
  }
});

test("topicState moves Not started -> Practising -> done and nextTopic skips done topics", () => {
  let g = {};
  assert.equal(topicState("g-be", g), "new");
  assert.equal(nextTopic(grammar.topics, g)?.id, "g-be");

  g = markTopicProgress(g, "g-be", { step: 2, practised: 3 }, 100);
  assert.equal(topicState("g-be", g), "practising");
  assert.equal(nextTopic(grammar.topics, g)?.id, "g-be");

  g = markTopicProgress(g, "g-be", { done: true, step: 4 }, 200);
  assert.equal(topicState("g-be", g), "done");
  assert.equal(nextTopic(grammar.topics, g)?.id, "g-present-simple");
});

test("mergeState keeps state.grammar progress from both devices", () => {
  const local = {
    ...initial,
    grammar: {
      "g-be": { started: true, done: true, practised: 8, updated: 200 },
      "g-present-simple": { started: true, done: false, step: 2, practised: 4, updated: 150 },
    },
  };
  const cloud = {
    ...initial,
    grammar: {
      "g-be": { started: true, done: false, step: 1, practised: 2, updated: 100 },
      "g-future": { started: true, done: true, practised: 8, updated: 300 },
    },
  };
  const merged = mergeState(local, cloud, initial);
  assert.equal(merged.grammar["g-be"].done, true);
  assert.equal(merged.grammar["g-present-simple"].practised, 4);
  assert.equal(merged.grammar["g-future"].done, true);
});

test("grammar review items preserve source tag and aggregate in grammarWeakTopics", () => {
  const item = add({ id: "g-be-q0", prompt: "I ____ 34.", answer: "I am 34.", lang: "en", tag: "grammar", source: "grammar:g-be" }, "2026-12-12", 1000);
  assert.equal(item.source, "grammar:g-be");
  const weak = grammarWeakTopics([item], grammar.topics);
  assert.equal(weak.length, 1);
  assert.equal(weak[0].topic.id, "g-be");
  assert.equal(weak[0].count, 1);
});
