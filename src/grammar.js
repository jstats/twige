// Pure grammar curriculum & progress helpers (unit-tested in tests/grammar.test.js).

export const TOPIC_ORDER = [
  "g-be",
  "g-present-simple",
  "g-present-continuous",
  "g-past-simple",
  "g-past-continuous",
  "g-future",
  "g-present-perfect",
  "g-present-perfect-vs-past",
  "g-for-since-ago",
  "g-tense-map",
  "g-prep-time",
  "g-prep-place",
  "g-prep-movement",
  "g-prep-of",
  "g-prep-to-for",
  "g-prep-verb-pairs",
  "g-prep-phrases",
  "g-articles",
  "g-countable-uncountable",
  "g-questions",
  "g-pronouns-possessives",
  "g-negatives",
];

/**
 * Returns "done" | "practising" | "new" for a grammar topic.
 */
export function topicState(topicId, grammarState = {}) {
  const entry = grammarState?.[topicId];
  if (!entry) return "new";
  if (entry.done) return "done";
  if (entry.started || (entry.practised || 0) > 0 || (entry.step || 0) > 0) return "practising";
  return "new";
}

/**
 * Returns the first topic not yet marked "done", or null if all are done.
 */
export function nextTopic(topics = [], grammarState = {}) {
  return topics.find((t) => topicState(t.id, grammarState) !== "done") || null;
}

/**
 * Returns a new grammarState object with progress updated for topicId.
 */
export function markTopicProgress(grammarState = {}, topicId, patch = {}, now = Date.now()) {
  const prev = grammarState?.[topicId] || {};
  return {
    ...(grammarState || {}),
    [topicId]: {
      ...prev,
      ...patch,
      started: true,
      done: Boolean(prev.done || patch.done),
      practised: Math.max(prev.practised || 0, patch.practised || 0),
      updated: patch.updated || now,
    },
  };
}

/**
 * Merges two state.grammar maps without losing progress from either device.
 */
export function mergeGrammarState(local = {}, cloud = {}) {
  const out = {};
  const ids = new Set([...Object.keys(cloud || {}), ...Object.keys(local || {})]);
  for (const id of ids) {
    const a = local?.[id];
    const b = cloud?.[id];
    if (!a) { out[id] = b; continue; }
    if (!b) { out[id] = a; continue; }
    const newer = (a.updated || 0) >= (b.updated || 0) ? a : b;
    out[id] = {
      ...newer,
      started: Boolean(a.started || b.started || a.done || b.done),
      done: Boolean(a.done || b.done),
      practised: Math.max(a.practised || 0, b.practised || 0),
      updated: Math.max(a.updated || 0, b.updated || 0),
    };
  }
  return out;
}

/**
 * Returns grammar topics that currently have items in the SRS review queue,
 * ordered by number of review items (most items first).
 */
export function grammarWeakTopics(reviews = [], topics = []) {
  const counts = new Map();
  for (const item of reviews || []) {
    if (typeof item?.source === "string" && item.source.startsWith("grammar:")) {
      const id = item.source.slice(8);
      counts.set(id, (counts.get(id) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([id, count]) => ({ topic: topics.find((t) => t.id === id), count }))
    .filter((x) => x.topic)
    .sort((a, b) => b.count - a.count);
}
