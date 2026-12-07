"use client";

import { cue } from "@/lib/feedback";
import type { Game } from "@/lib/store";
import { FreshIdeasBadge } from "./FreshIdeasBadge";

export function Saved({ game, say, toPlay }: { game: Game; say: (t: string) => void; toPlay: () => void }) {
  const names = [...game.data.saved].reverse();

  if (!names.length)
    return (
      <section className="page">
        <h2>Saved names</h2>
        <p className="lede">Nothing saved yet. Tap Save on any name you want to come back to, and it lands here.</p>
        <button className="save" onClick={toPlay}>Start rating names</button>
      </section>
    );

  return (
    <section className="page">
      <div className="page-head">
        <h2>Saved names</h2>
        <button
          className="small"
          onClick={async () => {
            await navigator.clipboard.writeText(names.join("\n"));
            cue("tap");
            say("Saved names copied.");
          }}
        >
          Copy list
        </button>
      </div>
      <p className="lede">{names.length === 1 ? "1 name you want to come back to." : `${names.length} names you want to come back to.`}</p>
      <ul className="saved-grid">
        {names.map((name) => {
          const e = game.lookup.get(name);
          return (
            <li key={name} className="tag mini">
              <div className="tag-band" />
              <div className="tag-body">
                {e?.ai && <FreshIdeasBadge />}
                <h3>{name}</h3>
                {e && <p className="meaning">{e.origin}: {e.meaning}</p>}
                <button
                  className="link"
                  onClick={() => {
                    game.toggleSaved(name);
                    cue("undo");
                    say(`${name} removed from Saved.`);
                  }}
                >
                  Remove
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
