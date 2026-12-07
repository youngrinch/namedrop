// The taste engine. Every name is a bundle of traits (style tags, popularity
// band, syllables, ending sound, length). Each reaction nudges the weight of
// every trait on that name. The starting weights come from Jordan and Elyse's
// written taste profile, so the first card is already an informed guess.

import { BLOCKED, NameEntry, POOL, SEEDS } from "./names";

export type Reaction = "further" | "nope" | "like" | "closer" | "save";

export const SIGNAL: Record<Reaction, number> = {
  further: -1.6, // straying from our taste: strong push away from these traits
  nope: -0.6, //    not this name: light push away
  like: 1,
  closer: 1.6, //   closer to what we're thinking: strong pull toward these traits
  save: 2,
};

export type Ratings = Record<string, Reaction>;
type Evidence = { sum: number; n: number };
export type Weights = Map<string, Evidence>;

const GROUP_WEIGHT: Record<string, number> = { tag: 1, band: 1.2, syll: 0.6, end: 0.7, len: 0.3, start: 0.3 };
const SHRINK = 1.5; // extra "neutral" evidence so one reaction can't swing a trait all the way

function ending(name: string): string {
  const n = name.toLowerCase();
  if (/(a|ah)$/.test(n)) return "a";
  if (/(ie|y|ee|i|ey)$/.test(n)) return "ee";
  if (/n$/.test(n)) return "n";
  if (/r$/.test(n)) return "r";
  if (/(l|lle)$/.test(n)) return "l";
  if (/e$/.test(n)) return "e";
  return "other";
}

export function traits(e: NameEntry): string[] {
  const len = e.name.length <= 4 ? "short" : e.name.length <= 6 ? "mid" : "long";
  return [
    ...e.tags.map((t) => `tag:${t}`),
    `band:${e.band}`,
    `syll:${Math.min(e.syll, 4)}`,
    `end:${ending(e.name)}`,
    `len:${len}`,
    `start:${/^[AEIOU]/.test(e.name) ? "vowel" : "consonant"}`,
  ];
}

// --- Starting point, from baby-name-taste-profile.md -------------------------

const PRIOR_RULES: [string, number, number][] = [
  // [trait, signal, how many reactions it counts as]
  ["band:A", 0.2, 2], //   just outside the top 20: allowed
  ["band:B", 0.6, 2],
  ["band:C", 0.9, 3], //   top 200 is fine: uncommon but familiar
  ["band:D", 0.8, 3],
  ["band:E", 0.3, 2],
  ["band:F", -1.2, 3], //  not weird, not niche
  ["tag:soft", 0.8, 3], // the Olivia / Sophie feel
  ["tag:classic", 0.6, 3],
  ["tag:unisex", 0.2, 2], // open to unisex names (Parker), not looking for them
  ["tag:crossover", 0.5, 2], // open to Chinese roots that read as Western (Lina)
  ["tag:word", -0.6, 2], // not weird, not niche
  ["tag:boho", -0.6, 2],
  ["tag:vintage", -1.5, 3], // old-English sounding
  ["tag:storybook", -1.5, 3], // novel sounding (Fiona, Margot)
  ["tag:momgen", -2, 4], // traditionally "normal" (Lauren, Jennifer)
  ["tag:y2k", -0.8, 2], // the 2000s version of "normal"
];

function add(w: Weights, trait: string, signal: number, count = 1) {
  const ev = w.get(trait) ?? { sum: 0, n: 0 };
  w.set(trait, { sum: ev.sum + signal * count, n: ev.n + count });
}

function startingWeights(): Weights {
  const w: Weights = new Map();
  for (const [trait, signal, count] of PRIOR_RULES) add(w, trait, signal, count);
  for (const { entry, signal } of SEEDS)
    for (const t of traits(entry)) if (t.startsWith("tag:")) add(w, t, signal); // style only: a dozen names say little about sound
  return w;
}

export const STARTING = startingWeights();

// --- Learning ----------------------------------------------------------------

export function learn(ratings: Ratings, lookup: Map<string, NameEntry>): Weights {
  const w: Weights = new Map([...STARTING].map(([k, v]) => [k, { ...v }]));
  for (const [name, reaction] of Object.entries(ratings)) {
    const entry = lookup.get(name);
    if (entry) for (const t of traits(entry)) add(w, t, SIGNAL[reaction]);
  }
  return w;
}

export function weightOf(w: Weights, trait: string): number {
  const ev = w.get(trait);
  return ev ? ev.sum / (ev.n + SHRINK) : 0;
}

export function score(e: NameEntry, w: Weights): number {
  let total = 0;
  let weight = 0;
  for (const t of traits(e)) {
    const g = GROUP_WEIGHT[t.split(":")[0]];
    total += g * weightOf(w, t);
    weight += g;
  }
  return total / weight;
}

export function matchPercent(s: number): number {
  return Math.max(5, Math.min(98, Math.round(50 + 48 * Math.tanh(s * 1.4))));
}

// --- Picking the next card ---------------------------------------------------

export interface Pick {
  entry: NameEntry;
  match: number;
  wildcard: boolean;
  why: string[]; // trait ids that pull this name up
}

export function lookupOf(extra: NameEntry[]): Map<string, NameEntry> {
  return new Map([...POOL, ...extra].map((e) => [e.name, e]));
}

export function remaining(ratings: Ratings, extra: NameEntry[]): NameEntry[] {
  return [...extra, ...POOL].filter((e) => !(e.name in ratings) && !BLOCKED.has(e.name.toLowerCase()));
}

export function describe(entry: NameEntry, w: Weights, wildcard = false): Pick {
  const why = traits(entry)
    .filter((t) => !t.startsWith("len:") && !t.startsWith("start:"))
    .map((t) => [t, weightOf(w, t)] as const)
    .filter(([, v]) => v > 0.15)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([t]) => t);
  return { entry, match: matchPercent(score(entry, w)), wildcard, why };
}

export function pickNext(ratings: Ratings, extra: NameEntry[], rand: () => number = Math.random): Pick | null {
  const left = remaining(ratings, extra);
  if (!left.length) return null;
  const w = learn(ratings, lookupOf(extra));

  // Fresh ideas you asked for come up first.
  const fresh = left.find((e) => e.ai);
  if (fresh) return describe(fresh, w);

  const ranked = left.map((e) => ({ e, s: score(e, w) })).sort((a, b) => b.s - a.s);

  // Every sixth card is a wildcard: a decent name whose traits we know least
  // about, so the profile keeps learning instead of circling one style.
  if (Object.keys(ratings).length % 6 === 5) {
    const pool = ranked.slice(0, Math.ceil(ranked.length * 0.35));
    const novelty = (e: NameEntry) =>
      traits(e).reduce((sum, t) => sum + 1 / (1 + (w.get(t)?.n ?? 0)), 0) + rand() * 0.2;
    const pick = pool.reduce((best, c) => (novelty(c.e) > novelty(best.e) ? c : best));
    return describe(pick.e, w, true);
  }

  // Otherwise: one of the dozen best matches, skipping names that start like
  // the last few you rated, so you don't get Anna, Annie, Ana in a row.
  const recent = Object.keys(ratings).slice(-3).map((n) => n.slice(0, 2));
  const top = ranked.filter((c) => !recent.includes(c.e.name.slice(0, 2))).slice(0, 12);
  const pick = (top.length ? top : ranked)[Math.floor(rand() * Math.min(12, top.length || ranked.length))];
  return describe(pick.e, w);
}

// --- Words for traits ----------------------------------------------------------

const TAG_WORDS: Record<string, string> = {
  modern: "modern names",
  classic: "timeless classics",
  vintage: "vintage revivals",
  storybook: "storybook names",
  nature: "nature names",
  surname: "surname-style names",
  unisex: "unisex names",
  crossover: "names that work in Chinese too",
  intl: "international names",
  soft: "soft, flowing sounds",
  crisp: "short, crisp sounds",
  nickname: "nickname-style names",
  word: "word names",
  mythic: "mythological names",
  elegant: "elegant French-leaning names",
  boho: "free-spirited names",
  frilly: "long, ornate names",
  june: "summery names",
  y2k: "2000s favorites",
  momgen: "names from your own generation",
};

const OTHER_WORDS: Record<string, string> = {
  "band:A": "very popular names (top 50)",
  "band:B": "top-100 names",
  "band:C": "top-200 names",
  "band:D": "top-500 names",
  "band:E": "top-1,000 names",
  "band:F": "rare names",
  "syll:1": "one syllable",
  "syll:2": "two syllables",
  "syll:3": "three syllables",
  "syll:4": "four or more syllables",
  "end:a": "ending in an “a” sound",
  "end:ee": "ending in an “ee” sound",
  "end:n": "ending in “n”",
  "end:r": "ending in “r”",
  "end:l": "ending in “l”",
  "end:e": "ending in a silent “e”",
  "end:other": "other consonant endings",
  "len:short": "short spellings",
  "len:mid": "medium-length spellings",
  "len:long": "long spellings",
  "start:vowel": "starting with a vowel",
  "start:consonant": "starting with a consonant",
};

export function traitWords(trait: string): string {
  return trait.startsWith("tag:") ? (TAG_WORDS[trait.slice(4)] ?? trait.slice(4)) : (OTHER_WORDS[trait] ?? trait);
}

export function leanings(w: Weights): { toward: [string, number][]; away: [string, number][] } {
  const all = [...w.keys()]
    .filter((t) => t !== "tag:momgen" && !t.startsWith("start:") && !t.startsWith("len:"))
    .map((t) => [t, weightOf(w, t)] as [string, number]);
  return {
    toward: all.filter(([, v]) => v > 0.1).sort((a, b) => b[1] - a[1]).slice(0, 7),
    away: all.filter(([, v]) => v < -0.1).sort((a, b) => a[1] - b[1]).slice(0, 7),
  };
}
