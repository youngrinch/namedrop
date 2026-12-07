"use client";

import { useEffect, useRef, useState } from "react";
import { cue, setSoundOn } from "@/lib/feedback";
import { decodeShare, useGame } from "@/lib/store";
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
    if (!location.hash.startsWith("#d=")) return;
    setIncoming(decodeShare(location.hash));
    history.replaceState(null, "", location.pathname);
  }, []);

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
      </header>

      <main>
        {!game.ready ? null : tab === "play" ? (
          <Deck game={game} say={say} />
        ) : tab === "saved" ? (
          <Saved game={game} say={say} toPlay={() => setTab("play")} />
        ) : (
          <Taste game={game} say={say} toPlay={() => setTab("play")} />
        )}
      </main>

      {incoming && (
        <div className="sheet-wrap" role="dialog" aria-modal="true" aria-labelledby="incoming-title">
          <div className="sheet">
            <h2 id="incoming-title">Add shared picks to this device?</h2>
            <p>
              This link carries {Object.keys(incoming.ratings).length} rated and {incoming.saved.length} saved. They'll be combined with what's
              already on this device.
            </p>
            <div className="row">
              <button className="small" onClick={() => setIncoming(null)}>Not now</button>
              <button
                className="save"
                onClick={() => {
                  game.merge(incoming);
                  setIncoming(null);
                  cue("fresh");
                  say("Shared picks added.");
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
