"use client";

import { useEffect, useRef, useState } from "react";
import { cue, setSoundOn } from "@/lib/feedback";
import { decodeShare, useGame } from "@/lib/store";
import { supabase } from "@/lib/account";
import { Account } from "./Account";
import { SharedShortlist } from "./SharedShortlist";
import { Deck } from "./Deck";
import { Icon } from "./Icon";
import { Saved } from "./Saved";
import { Taste } from "./Taste";

type Tab = "play" | "saved" | "taste";
type Incoming = NonNullable<ReturnType<typeof decodeShare>>;

export function Game() {
  const game = useGame();
  const [tab, setTab] = useState<Tab>("play");
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [incoming, setIncoming] = useState<Incoming | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const say = (text: string) => {
    clearTimeout(timer.current);
    setToast({ id: Date.now(), text });
    timer.current = setTimeout(() => setToast(null), 3600);
  };

  useEffect(() => setSoundOn(game.data.sound), [game.data.sound]);

  // A share link carries the other device's picks after "#d=".
  useEffect(() => {
    if (location.hash.startsWith("#join=")) {
      setTab("saved");
      if (supabase) void supabase.auth.getSession().then(({ data }) => {
        if (!data.session) setAccountOpen(true);
      });
      return;
    }
    if (!location.hash.startsWith("#d=")) return;
    setIncoming(decodeShare(location.hash));

  }, []);

  function closeIncoming() {
    setIncoming(null);
    history.replaceState(null, "", location.pathname + location.search);
  }

  const go = (t: Tab) => {
    cue("tap");
    setTab(t);
  };

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "play", label: "Play", icon: "play" },
    { id: "saved", label: "Saved", icon: "save" },
    { id: "taste", label: "Our taste", icon: "taste" },
  ];

  return (
    <div className="app" data-theme="girl">
      <header className="top">
        <span className="wordmark">Namedrop</span>
        <nav className="tabs" aria-label="Sections">
          {tabs.map((t) => (
            <button key={t.id} id={`tab-${t.id}`} className={tab === t.id ? "on" : ""} aria-current={tab === t.id ? "page" : undefined} onClick={() => go(t.id)}>
              <Icon name={t.icon} />
              {t.label}
              {t.id === "saved" && game.data.saved.length > 0 && (
                <em key={game.data.saved.length} className="count">{game.data.saved.length}</em>
              )}
            </button>
          ))}
        </nav>
        <div className="account-controls">
        {supabase && (
          <button className="small account-link" disabled={game.user === undefined} onClick={() => setAccountOpen(true)}>
            {game.user ? "Account" : "Sign in"}
          </button>
        )}
        <button
          className="sound"
          aria-label={game.data.sound ? "Turn sound off" : "Turn sound on"}
          onClick={() => {
            const on = !game.data.sound;
            setSoundOn(on);
            game.setSound(on);
            if (on) cue("tap");
          }}
        >
          <Icon name={game.data.sound ? "sound" : "muted"} />
        </button>
        </div>
      </header>

      <main>
        {game.user && (
          <div className="account-status" role="status">
            {game.sync.failed
              ? "Couldn’t sync. Namedrop will retry automatically."
              : game.sync.saving
                ? "Saving to your account…"
                : game.sync.loaded ? "Synced to your account" : "Loading your history…"}
          </div>
        )}
        {game.ready && game.canImportLocal && (
          <div className="account-import">
            <p>Bring the picks saved in this browser into your account.</p>
            <div className="row wrap">
              <button className="small" onClick={game.dismissLocal}>Not now</button>
              <button className="save" onClick={() => void game.importLocal().catch(() => say("Couldn’t import picks. Try again."))}>Import browser picks</button>
            </div>
          </div>
        )}
        {!game.ready ? null : tab === "play" ? (
          <Deck game={game} say={say} />
        ) : tab === "saved" ? (
          <>
            <Saved game={game} say={say} toPlay={() => setTab("play")} />
            {game.user && <SharedShortlist key={game.user.id} userId={game.user.id} saved={game.data.saved} />}
          </>
        ) : (
          <Taste game={game} say={say} toPlay={() => setTab("play")} />
        )}
      </main>

      {accountOpen && <Account game={game} close={() => setAccountOpen(false)} />}
      {game.ready && incoming && !accountOpen && (
        <div className="sheet-wrap" role="dialog" aria-modal="true" aria-labelledby="incoming-title">
          <div className="sheet">
            <h2 id="incoming-title">Import shared picks?</h2>
            <p>
              This link carries {Object.keys(incoming.ratings).length} rated and {incoming.saved.length} saved. They'll be combined with what's
              already {game.user ? "in your account" : "on this device"}.
            </p>
            <div className="row">
              <button className="small" onClick={closeIncoming}>Not now</button>
              <button
                className="save"
                onClick={async () => {
                  try {
                    await game.merge(incoming);
                    closeIncoming();
                    cue("fresh");
                    say("Shared picks added.");
                  } catch {
                    say("Couldn’t import picks. Try again.");
                  }
                }}
              >
                Add shared picks
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div key={toast.id} className="toast" role="status">{toast.text}</div>}
      <div id="fx" aria-hidden />
    </div>
  );
}
