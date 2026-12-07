"use client";

import { useEffect, useMemo, useState } from "react";
import { BLOCKED, NameEntry } from "./names";
import { describe, learn, lookupOf, pickNext, type Reaction } from "./taste";
import { applyChange, EMPTY_PICKS, hasPicks, replay, type Change, type Picks } from "./history";
import { useAccount } from "./account";
import { useHistorySync } from "./sync";
import { z } from "zod";

const KEY = "namedrop:v1";
const ORDER: Reaction[] = ["further", "nope", "like", "closer", "save"];

export interface Data extends Picks {
  sound: boolean;
}
const EMPTY: Data = { ...EMPTY_PICKS, sound: true };
const SOUND_KEY = "namedrop:sound";
const nameSchema = z.string().min(1).max(100).refine((name) => !Object.hasOwn(Object.prototype, name));
const entrySchema = z.object({
  name: nameSchema,
  band: z.enum(["A", "B", "C", "D", "E", "F"]),
  syll: z.number().int().min(1).max(10),
  origin: z.string().max(500),
  meaning: z.string().max(500),
  tags: z.array(z.string().max(50)).max(30),
  ai: z.boolean().optional(),
});
const shareSchema = z.object({
  r: z.array(z.tuple([nameSchema, z.number().int().min(0).max(4)])).max(5000),
  s: z.array(nameSchema).max(5000),
  x: z.array(entrySchema).max(1000),
});

export function encodeShare(d: Picks): string {
  const json = JSON.stringify({
    r: Object.entries(d.ratings).map(([n, r]) => [n, ORDER.indexOf(r)]),
    s: d.saved,
    x: d.extra,
  });
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let start = 0; start < bytes.length; start += 8192) {
    binary += String.fromCharCode(...bytes.subarray(start, start + 8192));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeShare(code: string): Picks | null {
  try {
    const clean = code.trim().replace(/^.*#d=/, "").replace(/-/g, "+").replace(/_/g, "/");
    if (clean.length > 1200000) return null;
    const bytes = Uint8Array.from(atob(clean), (c) => c.charCodeAt(0));
    const { r, s, x } = shareSchema.parse(JSON.parse(new TextDecoder().decode(bytes)));
    return { ratings: Object.fromEntries(r.map(([name, index]) => [name, ORDER[index]])), saved: s, extra: x };
  } catch {
    return null;
  }
}

async function fingerprint(picks: Picks): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(encodeShare(picks)));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function useGame() {
  const user = useAccount();
  const sync = useHistorySync(user?.id);
  const [local, setLocal] = useState<Data | null>(null);
  const [sound, setSound] = useState(true);
  const [forced, setForced] = useState<{ name: string; account?: string } | null>(null);
  const [dismissed, setDismissed] = useState<string>();
  const [legacyImport, setLegacyImport] = useState("");


  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const legacy = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
      setLocal(legacy);
      setSound(JSON.parse(localStorage.getItem(SOUND_KEY) ?? JSON.stringify(legacy.sound)));
    } catch {
      setLocal(EMPTY);
    }
  }, []);

  const [ratingData, setRatingData] = useState<Data | null>(null);
  useEffect(() => {
    if (!ratingData) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(ratingData));
    } catch {
      // The current browser session can still use the in-memory picks.
    }
  }, [ratingData]);
  const guest = ratingData ?? local;
  useEffect(() => {
    if (!user || !guest || !hasPicks(guest)) return;
    let active = true;
    void fingerprint(guest).then((value) => { if (active) setLegacyImport(value); }).catch(() => {});
    return () => { active = false; };
  }, [user, guest]);
  const localImported = sync.events.some(({ change }) => change.kind === "import" && change.source === legacyImport);
  const accountPicks = useMemo(() => replay(sync.events), [sync.events]);
  const data = user ? (sync.loaded ? { ...accountPicks, sound } : null) : guest && { ...guest, sound };

  async function importPicks(picks: Picks) {
    if (!user) {
      setRatingData((current) => {
        const existing = current ?? guest ?? EMPTY;
        const merged = applyChange(existing, { kind: "import", picks, source: "guest" });
        return { ...merged, sound, ratings: { ...existing.ratings, ...picks.ratings } };
      });
      return;
    }
    const source = await fingerprint(picks);
    sync.append({ kind: "import", picks, source });
  }

  const ratings = data?.ratings;
  const extra = data?.extra;
  const lookup = useMemo(() => lookupOf(extra ?? []), [extra]);
  const weights = useMemo(() => learn(ratings ?? {}, lookup), [ratings, lookup]);
  const pick = useMemo(() => {
    if (!ratings || !extra) return null;
    const back = forced && forced.account === user?.id && !Object.hasOwn(ratings, forced.name) ? lookup.get(forced.name) : undefined;
    return back ? describe(back, weights) : pickNext(ratings, extra);
  }, [ratings, extra, forced, lookup, weights, user?.id]);

  function update(change: Change) {
    if (!data || user === undefined) return;
    if (user) {
      sync.append(change);
    } else {
      setRatingData((current) => ({ ...applyChange(current ?? guest ?? EMPTY, change), sound }));
    }
  }

  const unrate = (name: string) => {
    update({ kind: "unrate", name });
    setForced({ name, account: user?.id });
  };

  return {
    ready: data !== null && user !== undefined,
    user,
    sync,
    events: sync.events,
    canImportLocal: Boolean(user && guest && hasPicks(guest) && legacyImport && !localImported && dismissed !== user.id),
    dismissLocal() {
      setDismissed(user?.id);
    },
    async importLocal() {
      if (!guest || !user) return;
      await importPicks({ ratings: guest.ratings, saved: guest.saved, extra: guest.extra });
      setDismissed(user.id);
    },
    data: data ?? EMPTY,
    lookup,
    weights,
    pick,
    rate(name: string, reaction: Reaction) {
      setForced(null);
      update({ kind: "rate", name, reaction });
    },
    undo(): string | null {
      const last = Object.keys(data?.ratings ?? {}).pop() ?? null;
      if (last) unrate(last);
      return last;
    },
    unrate,
    toggleSaved(name: string) {
      update({ kind: "save", name, saved: !data?.saved.includes(name) });
    },
    addFresh(entries: NameEntry[]): number {
      const fresh = entries.filter((e) => !lookup.has(e.name) && !BLOCKED.has(e.name.toLowerCase()));
      if (fresh.length) update({ kind: "fresh", entries: fresh.map((e) => ({ ...e, ai: true })) });
      return fresh.length;
    },
    setSound(on: boolean) {
      setSound(on);
      try {
        localStorage.setItem(SOUND_KEY, JSON.stringify(on));
      } catch {
        // Sound remains set for this session.
      }
    },
    merge: importPicks,
    reset() {
      setForced(null);
      update({ kind: "reset" });
    },
  };
}

export type Game = ReturnType<typeof useGame>;
