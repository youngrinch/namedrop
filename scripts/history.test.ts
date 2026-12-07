import { deepStrictEqual, equal } from "node:assert/strict";
import { test } from "node:test";
import { applyChange, EMPTY_PICKS, replay, type Change, type Picks } from "../lib/history";
import { decodeShare, encodeShare } from "../lib/store";

function events(...changes: Change[]) {
  return changes.map((change, index) => ({ event_id: String(index), change }));
}

const idea = { name: "Léna", band: "D", syll: 2, origin: "French", meaning: "Light", tags: ["soft"], ai: true } as const;
const picks: Picks = { ratings: { "Léna": "like" }, saved: ["Léna"], extra: [{ ...idea, tags: [...idea.tags] }] };

test("legacy share URLs round-trip ratings, saved names, and Fresh Ideas", () => {
  const code = encodeShare(picks);
  deepStrictEqual(decodeShare(`https://example.com/#d=${code}`), picks);
  equal(decodeShare("invalid"), null);
});

test("history preserves re-ratings and undos while applying the latest choice", () => {
  const log = events(
    { kind: "rate", name: "Lena", reaction: "save" },
    { kind: "unrate", name: "Lena" },
    { kind: "rate", name: "Lena", reaction: "closer" },
  );
  deepStrictEqual(replay(log), { ...EMPTY_PICKS, ratings: { Lena: "closer" } });
  equal(log.length, 3);
});

test("an older import preserves account ratings and cannot be replayed after a reset", () => {
  const importChange = { kind: "import", picks, source: "snapshot" } as const;
  const newer = applyChange(EMPTY_PICKS, { kind: "rate", name: "Léna", reaction: "nope" });
  deepStrictEqual(applyChange(newer, importChange), { ...picks, ratings: { "Léna": "nope" } });
  deepStrictEqual(replay(events(importChange, { kind: "reset" }, importChange)), EMPTY_PICKS);
});

test("concurrent saves from different devices survive replay", () => {
  deepStrictEqual(replay(events(
    { kind: "save", name: "Lena", saved: true },
    { kind: "save", name: "Parker", saved: true },
    { kind: "save", name: "Lena", saved: false },
  )).saved, ["Parker"]);
});
