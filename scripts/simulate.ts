// Checks the name data and proves the engine learns.
// A pretend couple with a hidden taste rates names; we compare how often they
// like what the engine serves against how often they'd like names at random.

import { BLOCKED, POOL, TAGS } from "../lib/names";
import { pickNext, Ratings, Reaction, remaining, STARTING, score } from "../lib/taste";

let failed = false;
const check = (ok: boolean, msg: string) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${msg}`);
  if (!ok) failed = true;
};

// Data checks
const names = POOL.map((e) => e.name);
check(new Set(names).size === names.length, `no duplicate names (${names.length} in pool)`);
check(POOL.every((e) => "ABCDEF".includes(e.band) && e.syll >= 1 && e.syll <= 5 && e.origin && e.meaning), "every row is complete");
const tagSet = new Set<string>(TAGS);
check(POOL.every((e) => e.tags.length > 0 && e.tags.every((t) => tagSet.has(t))), "every tag is in the vocabulary");
check(!names.some((n) => BLOCKED.has(n.toLowerCase())), "no blocked names in the pool");

// Starting profile checks
const byName = new Map(POOL.map((e) => [e.name, e]));
const s = (n: string) => score(byName.get(n)!, STARTING);
const ranked = [...POOL].sort((a, b) => score(b, STARTING) - score(a, STARTING));
console.log("\nFirst picks from the starting profile:", ranked.slice(0, 15).map((e) => e.name).join(", "));
console.log("Last picks:", ranked.slice(-10).map((e) => e.name).join(", "), "\n");
check(s("Lina") > s("Ophelia") && s("Parker") > s("Edith"), "profile examples outrank the hard-no styles");

// Learning check: hidden taste = loves nature and crisp names, dislikes surname-style and frilly.
function hiddenTaste(tags: string[]): Reaction {
  const v =
    tags.filter((t) => t === "nature" || t === "crisp").length -
    tags.filter((t) => t === "surname" || t === "frilly").length;
  return v >= 2 ? "save" : v === 1 ? "like" : v === 0 ? "nope" : "further";
}
const liked = (r: Reaction) => r === "like" || r === "save";
const baseline = POOL.filter((e) => liked(hiddenTaste(e.tags))).length / POOL.length;

let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const ratings: Ratings = {};
const hits: boolean[] = [];
for (let i = 0; i < 60; i++) {
  const pick = pickNext(ratings, [], rand)!;
  const r = hiddenTaste(pick.entry.tags);
  ratings[pick.entry.name] = r;
  if (!pick.wildcard) hits.push(liked(r));
}
const rate = (xs: boolean[]) => xs.filter(Boolean).length / xs.length;
const early = rate(hits.slice(0, 15));
const late = rate(hits.slice(-25));
console.log(`\nLiked at random: ${(baseline * 100).toFixed(0)}%. First 15 served: ${(early * 100).toFixed(0)}%. Last 25 served: ${(late * 100).toFixed(0)}%.`);
check(late > baseline + 0.2, "after learning, served names beat random picks by 20+ points");
check(remaining(ratings, []).length === POOL.length - 60, "rated names leave the deck");

process.exit(failed ? 1 : 0);
