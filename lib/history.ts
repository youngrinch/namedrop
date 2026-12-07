import type { NameEntry } from "./names";
import type { Ratings, Reaction } from "./taste";

export interface Picks {
  ratings: Ratings;
  saved: string[];
  extra: NameEntry[];
}

export const EMPTY_PICKS: Picks = { ratings: {}, saved: [], extra: [] };

export type Change =
  | { kind: "rate"; name: string; reaction: Reaction }
  | { kind: "unrate"; name: string }
  | { kind: "save"; name: string; saved: boolean }
  | { kind: "fresh"; entries: NameEntry[] }
  | { kind: "import"; picks: Picks; source: string }
  | { kind: "reset" };

export interface HistoryEvent {
  event_id: string;
  change: Change;
  created_at?: string;
}

export function applyChange(picks: Picks, change: Change): Picks {
  if (change.kind === "reset") return EMPTY_PICKS;
  if (change.kind === "fresh") return { ...picks, extra: addNames(picks.extra, change.entries) };
  if (change.kind === "import") {
    return {
      ratings: { ...change.picks.ratings, ...picks.ratings },
      saved: [...new Set([...picks.saved, ...change.picks.saved])],
      extra: addNames(picks.extra, change.picks.extra),
    };
  }
  const { name } = change;
  if (change.kind === "save") {
    return { ...picks, saved: saveName(picks.saved, name, change.saved) };
  }
  const ratings = { ...picks.ratings };
  delete ratings[name];
  if (change.kind === "unrate") {
    return { ...picks, ratings, saved: saveName(picks.saved, name, false) };
  }
  return {
    ...picks,
    ratings: { ...ratings, [name]: change.reaction },
    saved: change.reaction === "save" ? saveName(picks.saved, name, true) : picks.saved,
  };
}

function saveName(saved: string[], name: string, keep: boolean): string[] {
  if (!keep) return saved.filter((item) => item !== name);
  return saved.includes(name) ? saved : [...saved, name];
}

function addNames(existing: NameEntry[], incoming: NameEntry[]): NameEntry[] {
  const entries = new Map(existing.map((entry) => [entry.name, entry]));
  for (const entry of incoming) {
    if (!entries.has(entry.name)) entries.set(entry.name, entry);
  }
  return [...entries.values()];
}

export function replay(events: HistoryEvent[]): Picks {
  const imports = new Set<string>();
  return events.reduce((picks, { change }) => {
    if (change.kind === "import") {
      if (imports.has(change.source)) return picks;
      imports.add(change.source);
    }
    return applyChange(picks, change);
  }, EMPTY_PICKS);
}

export function hasPicks(picks: Picks): boolean {
  return Boolean(Object.keys(picks.ratings).length || picks.saved.length || picks.extra.length);
}
