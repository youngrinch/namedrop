"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { supabase } from "@/lib/account";

interface SharedPick {
  name: string;
  added_by: string;
}

export function SharedShortlist({ userId, saved }: { userId: string; saved: string[] }) {
  const [listId, setListId] = useState<string>();
  const [picks, setPicks] = useState<SharedPick[]>([]);
  const [invite, setInvite] = useState("");
  const [join, setJoin] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [loadFailed, setLoadFailed] = useState(false);
  const fetchVersion = useRef(0);

  useEffect(() => {
    const match = /^#join=([a-f0-9-]{36})$/i.exec(location.hash);
    if (match) setJoin(match[1]);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    let active = true;
    async function read() {
      const version = ++fetchVersion.current;
      try {
        const { data: membership, error: membershipError } = await client.from("namedrop_shortlist_members")
          .select("shortlist_id").eq("user_id", userId).maybeSingle();
        if (membershipError) throw membershipError;
        const nextId = membership?.shortlist_id;
        const { data, error } = nextId
          ? await client.from("namedrop_shared_picks").select("name,added_by").eq("shortlist_id", nextId).order("created_at")
          : { data: [], error: null };
        if (error) throw error;
        if (!active || version !== fetchVersion.current) return;
        setListId(nextId);
        setPicks(data);
        setLoadFailed(false);
      } catch {
        if (active && version === fetchVersion.current) setLoadFailed(true);
      }
    }
    void read();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void read();
    }, 5000);
    window.addEventListener("focus", read);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("focus", read);
    };
  }, [userId, refresh]);

  async function change(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      await action();
      setRefresh((value) => value + 1);
    } catch (error) {
      setMessage(error && typeof error === "object" && "message" in error
        ? String(error.message)
        : "Couldn’t update the shortlist. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function add(event: FormEvent) {
    event.preventDefault();
    const pick = name.trim();
    if (!pick || !listId) return;
    void change(async () => {
      const { error } = await supabase!.from("namedrop_shared_picks").insert({ shortlist_id: listId, name: pick, added_by: userId });
      if (error && error.code !== "23505") throw error;
      setName("");
    });
  }

  return (
    <section className="page shared-shortlist">
      <h3>Shared shortlist</h3>
      <p className="note">Invite someone to share this list. Your personal ratings stay private.</p>
      {loadFailed && <p role="status">Couldn’t load the shortlist. Retrying automatically.</p>}
      {join ? (
        <button className="save" disabled={busy} onClick={() => void change(async () => {
          const { error } = await supabase!.rpc("namedrop_join", { token: join });
          if (error) throw error;
          setJoin("");
          history.replaceState(null, "", location.pathname + location.search);
        })}>Accept shortlist invite</button>
      ) : (
        <button className="small" disabled={busy} onClick={() => void change(async () => {
          const { data, error } = await supabase!.rpc("namedrop_invite");
          if (error) throw error;
          setInvite(`${location.origin}${location.pathname}#join=${data}`);
        })}>Create invite link</button>
      )}
      {invite && (
        <div className="row wrap">
          <input aria-label="Shortlist invite link" readOnly value={invite} onFocus={(event) => event.target.select()} />
          <button className="small" onClick={() => void navigator.clipboard.writeText(invite)
            .then(() => setMessage("Invite link copied. It expires in 24 hours after creation."))
            .catch(() => setMessage("Select the invite link and copy it."))}>Copy invite</button>
        </div>
      )}
      {listId && (
        <>
          <form className="row wrap" onSubmit={add}>
            <input aria-label="Name to share" placeholder="Name to share" value={name} maxLength={100}
              list="shareable-picks" onChange={(event) => setName(event.target.value)} />
            <datalist id="shareable-picks">{saved.map((pick) => <option key={pick} value={pick} />)}</datalist>
            <button className="small" disabled={busy || !name.trim()}>Add to shortlist</button>
          </form>
          <ul className="history">
            {[...new Set(picks.map((pick) => pick.name))].map((pick) => {
              const supporters = picks.filter((item) => item.name === pick);
              return (
                <li key={pick}>
                  <b>{pick}</b>
                  {supporters.length > 1 && <span className="note">Both picked</span>}
                  {supporters.some((item) => item.added_by === userId) && (
                    <button className="link" disabled={busy} onClick={() => void change(async () => {
                      const { error } = await supabase!.from("namedrop_shared_picks").delete()
                        .eq("shortlist_id", listId).eq("name", pick).eq("added_by", userId);
                      if (error) throw error;
                    })}>Remove my pick</button>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
      {message && <p role="status">{message}</p>}
    </section>
  );
}
