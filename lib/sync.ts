"use client";

import { useEffect, useState, useEffectEvent, useRef, useMemo } from "react";
import { supabase } from "./account";
import type { Change, HistoryEvent } from "./history";

const NO_EVENTS: HistoryEvent[] = [];

interface SyncState {
  userId: string;
  events: HistoryEvent[];
  loaded: boolean;
  failed: boolean;
}

function prefix(userId: string) {
  return `namedrop:pending:${userId}:`;
}

// A separate key per action lets tabs queue changes without replacing each other's work.
function readPending(userId: string): HistoryEvent[] {
  try {
    return Object.keys(localStorage)
      .filter((key) => key.startsWith(prefix(userId)))
      .sort()
      .flatMap((key) => {
        const value = localStorage.getItem(key);
        return value ? [JSON.parse(value) as HistoryEvent] : [];
      });
  } catch {
    return [];
  }
}

export function useHistorySync(userId: string | undefined) {
  const [remote, setRemote] = useState<SyncState | null>(null);
  const [optimistic, setOptimistic] = useState<{ userId: string; events: HistoryEvent[] } | null>(null);
  const pending = optimistic?.userId === userId ? optimistic?.events ?? NO_EVENTS : NO_EVENTS;
  const getPending = useEffectEvent((id: string) => optimistic?.userId === id ? optimistic.events : NO_EVENTS);
  const [request, setRequest] = useState(0);
  const lastTimestamp = useRef(0);

  useEffect(() => {
    if (!userId || !supabase) return;
    const client = supabase;
    const accountId = userId;
    let active = true;
    let running = false;
    let again = false;
    let remoteEvents: HistoryEvent[] = NO_EVENTS;
    let lastId = 0;
    const received = new Set<string>();

    async function sync() {
      if (!active) return;
      if (running) {
        again = true;
        return;
      }
      running = true;
      try {
        do {
          again = false;
          const queued = new Map(readPending(accountId).map((event) => [event.event_id, event]));
          for (const event of getPending(accountId)) queued.set(event.event_id, event);
          const batch = [...queued.values()].sort((a, b) => a.event_id.localeCompare(b.event_id));
          for (let start = 0; start < batch.length; start += 25) {
            if (!active) return;
            const { error } = await client.rpc("namedrop_append_events", {
              expected_user: accountId,
              entries: batch.slice(start, start + 25),
            });
            if (error) throw error;
          }

          if (!active) return;
          const events: HistoryEvent[] = [];
          const pageSize = 500;
          let cursor = lastId;
          while (active) {
            const { data, error } = await client.from("namedrop_events")
              .select("id,event_id,change,created_at")
              .eq("user_id", accountId)
              .gt("id", cursor)
              .order("id")
              .limit(pageSize);
            if (error) throw error;
            events.push(...data);
            if (data.length) cursor = data[data.length - 1].id;
            if (data.length < pageSize) break;
          }
          if (!active) return;
          lastId = cursor;
          for (const event of events) received.add(event.event_id);
          if (events.length) remoteEvents = [...remoteEvents, ...events];
          try {
            for (const event of batch) {
              if (received.has(event.event_id)) localStorage.removeItem(prefix(accountId) + event.event_id);
            }
          } catch {
            // Successful uploads can be retried safely if local storage is unavailable.
          }
          const confirmedEvents = remoteEvents;
          setRemote((current) => current?.userId === accountId && current.loaded && !current.failed && current.events === confirmedEvents
            ? current
            : { userId: accountId, events: confirmedEvents, loaded: true, failed: false });
          setOptimistic((current) => current?.userId === accountId && current.events.some((event) => received.has(event.event_id))
            ? { userId: accountId, events: current.events.filter((event) => !received.has(event.event_id)) }
            : current);
        } while (active && again);
      } catch {
        if (active) {
          setRemote((current) => current?.userId === accountId
            ? { ...current, failed: true }
            : { userId: accountId, events: [], loaded: false, failed: true });
        }
      } finally {
        running = false;
      }
    }

    function onStorage(event: StorageEvent) {
      if (event.key?.startsWith(prefix(accountId)) && event.newValue) void sync();
    }

    void sync();
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") void sync();
    }, 5000);
    window.addEventListener("focus", sync);
    window.addEventListener("online", sync);
    window.addEventListener("namedrop-sync", sync);
    window.addEventListener("storage", onStorage);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("focus", sync);
      window.removeEventListener("online", sync);
      window.removeEventListener("namedrop-sync", sync);
      window.removeEventListener("storage", onStorage);
    };
  }, [userId]);

  useEffect(() => {
    if (request) window.dispatchEvent(new Event("namedrop-sync"));
  }, [request]);

  function append(change: Change) {
    if (!userId) return;
    const timestamp = Math.max(Date.now(), lastTimestamp.current + 1);
    lastTimestamp.current = timestamp;
    const event: HistoryEvent = { event_id: `${timestamp}-${crypto.randomUUID()}`, change };
    try {
      localStorage.setItem(prefix(userId) + event.event_id, JSON.stringify(event));
    } catch {
      // Keep the action in memory while waiting for the server.
    }
    setOptimistic((current) => ({ userId, events: [...(current?.userId === userId ? current.events : []), event] }));
    setRequest((value) => value + 1);
  }

  const current = remote?.userId === userId ? remote : null;
  const confirmed = current?.events ?? NO_EVENTS;
  const outstanding = useMemo(() => {
    if (!pending.length) return NO_EVENTS;
    const knownIds = new Set(confirmed.map((event) => event.event_id));
    return pending.filter((event) => !knownIds.has(event.event_id));
  }, [confirmed, pending]);
  const events = useMemo(() => outstanding.length ? [...confirmed, ...outstanding] : confirmed, [confirmed, outstanding]);
  return {
    append,
    events,
    loaded: current?.loaded ?? false,
    failed: current?.failed ?? false,
    saving: outstanding.length > 0,
  };
}
