"use client";

// Everything you do is kept in this browser (localStorage). The share code is
// the same data packed into a link, for moving it to another device.

import { useEffect, useMemo, useState } from "react";
import { BLOCKED, NameEntry } from "./names";
import { describe, learn, lookupOf, pickNext, Ratings, Reaction } from "./taste";

const KEY = "namedrop:v1";
const ORDER: Reaction[] = ["further", "nope", "like", "closer", "save"];

export interface Data {
  ratings: Ratings; // insertion order is the order you rated in
  saved: string[];
  extra: NameEntry[]; // fresh ideas added to the pool
  sound: boolean;
}

const EMPTY: Data = { ratings: {}, saved: [], extra: [], sound: true };

export function encodeShare(d: Data): string {
  const json = JSON.stringify({
    r: Object.entries(d.ratings).map(([n, r]) => [n, ORDER.indexOf(r)]),
    s: d.saved,
    x: d.extra,
  });
  const bytes = new TextEncoder().encode(json);
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeShare(code: string): Pick<Data, "ratings" | "saved" | "extra"> | null {
  try {
    const clean = code.trim().replace(/^.*#d=/, "").replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(clean), (c) => c.charCodeAt(0));
    const o = JSON.parse(new TextDecoder().decode(bytes));
    const ratings: Ratings = {};
    for (const [n, i] of o.r) if (typeof n === "string" && ORDER[i]) ratings[n] = ORDER[i];
    return {
      ratings,
      saved: o.s.filter((n: unknown) => typeof n === "string"),
      extra: o.x.filter((e: NameEntry) => e && typeof e.name === "string" && Array.isArray(e.tags)),
    };
  } catch {
    return null;
  }
}

export function useGame() {
  const [data, setData] = useState<Data | null>(null);
  const [forced, setForced] = useState<string | null>(null); // a name brought back by undo or "rate again"

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      setData(raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY);
    } catch {
      setData(EMPTY);
    }
  }, []);

  useEffect(() => {
    if (data) localStorage.setItem(KEY, JSON.stringify(data));
  }, [data]);

  const ratings = data?.ratings;
  const extra = data?.extra;
  const lookup = useMemo(() => lookupOf(extra ?? []), [extra]);
  const weights = useMemo(() => learn(ratings ?? {}, lookup), [ratings, lookup]);
  const pick = useMemo(() => {
    if (!ratings || !extra) return null;
    const back = forced && !(forced in ratings) ? lookup.get(forced) : undefined;
    return back ? describe(back, weights) : pickNext(ratings, extra);
  }, [ratings, extra, forced, lookup, weights]);

  const update = (fn: (d: Data) => Data) => setData((d) => d && fn(d));
  const without = (r: Ratings, name: string) => Object.fromEntries(Object.entries(r).filter(([n]) => n !== name));

  const unrate = (name: string) => {
    update((d) => ({ ...d, ratings: without(d.ratings, name), saved: d.saved.filter((n) => n !== name) }));
    setForced(name);
  };

  return {
    ready: data !== null,
    data: data ?? EMPTY,
    lookup,
    weights,
    pick,
    rate(name: string, reaction: Reaction) {
      setForced(null);
      update((d) => ({
        ...d,
        ratings: { ...without(d.ratings, name), [name]: reaction },
        saved: reaction === "save" && !d.saved.includes(name) ? [...d.saved, name] : d.saved,
      }));
    },
    undo(): string | null {
      const last = Object.keys(data?.ratings ?? {}).pop() ?? null;
      if (last) unrate(last);
      return last;
    },
    unrate,
    toggleSaved(name: string) {
      update((d) => ({
        ...d,
        saved: d.saved.includes(name) ? d.saved.filter((n) => n !== name) : [...d.saved, name],
      }));
    },
    addFresh(entries: NameEntry[]): number {
      const fresh = entries.filter((e) => !lookup.has(e.name) && !BLOCKED.has(e.name.toLowerCase()));
      update((d) => ({ ...d, extra: [...d.extra, ...fresh.map((e) => ({ ...e, ai: true }))] }));
      return fresh.length;
    },
    setSound(sound: boolean) {
      update((d) => ({ ...d, sound }));
    },
    merge(incoming: Pick<Data, "ratings" | "saved" | "extra">) {
      update((d) => ({
        ...d,
        ratings: { ...d.ratings, ...incoming.ratings },
        saved: [...new Set([...d.saved, ...incoming.saved])],
        extra: [...d.extra, ...incoming.extra.filter((e) => !d.extra.some((x) => x.name === e.name))],
      }));
    },
    reset() {
      setForced(null);
      update((d) => ({ ...EMPTY, sound: d.sound }));
    },
  };
}

export type Game = ReturnType<typeof useGame>;
