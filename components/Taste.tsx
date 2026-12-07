"use client";

import { useState } from "react";
import { cue } from "@/lib/feedback";
import { decodeShare, encodeShare, Game } from "@/lib/store";
import { leanings, Reaction, traitWords } from "@/lib/taste";

const WORD: Record<Reaction, string> = { further: "Further", nope: "Nope", like: "Like", closer: "Closer", save: "Saved" };

const STARTING_POINTS = [
  "Uncommon but familiar. Not weird, not niche.",
  "Top-200 popularity is fine. The current top 20 is out (Olivia and Sophie have the right feel but are too popular).",
  "Open to unisex names like Parker.",
  "Open to names with Chinese roots that also read as European or American, like Lina.",
  "No old-English or novel-sounding names like Fiona or Margot.",
  "No traditionally “normal” names like Lauren, Jennifer, Melissa or Rebecca.",
  "Reese, Sloane, Kaia and Sienna are out on taste. Camden is taken.",
  "June, Elyse's middle name, is in the mix as inspiration or a middle name.",
];

function Bars({ rows, tone }: { rows: [string, number][]; tone: "toward" | "away" }) {
  const max = Math.max(...rows.map(([, v]) => Math.abs(v)), 0.01);
  return (
    <ul className={`bars ${tone}`}>
      {rows.map(([trait, v]) => (
        <li key={trait}>
          <span>{traitWords(trait)}</span>
          <div><i style={{ width: `${(Math.abs(v) / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

export function Taste({ game, say, toPlay }: { game: Game; say: (t: string) => void; toPlay: () => void }) {
  const { toward, away } = leanings(game.weights);
  const history = Object.entries(game.data.ratings).reverse();
  const [code, setCode] = useState("");

  async function share() {
    const url = `${location.origin}/#d=${encodeShare(game.data)}`;
    cue("tap");
    if (navigator.share) {
      try {
        await navigator.share({ title: "Our Namedrop picks", url });
      } catch {
        // Share sheet closed.
      }
    } else {
      await navigator.clipboard.writeText(url);
      say("Link copied. Open it on the other device.");
    }
  }

  function bringIn() {
    const incoming = decodeShare(code);
    if (!incoming) return say("That code didn't work. Paste the whole link from the other device.");
    game.merge(incoming);
    setCode("");
    cue("fresh");
    say(`Added ${Object.keys(incoming.ratings).length} rated and ${incoming.saved.length} saved.`);
  }

  return (
    <section className="page">
      <h2>Our taste</h2>
      <p className="lede">
        {history.length
          ? `Built from your written taste profile and ${history.length} rated ${history.length === 1 ? "name" : "names"}. It updates with every reaction.`
          : "This is your written taste profile, before any ratings. It updates with every reaction."}
      </p>

      <div className="split">
        <div>
          <h3>Leaning toward</h3>
          <Bars rows={toward} tone="toward" />
        </div>
        <div>
          <h3>Leaning away from</h3>
          <Bars rows={away} tone="away" />
        </div>
      </div>

      <h3>Where you started</h3>
      <ul className="points">
        {STARTING_POINTS.map((p) => <li key={p}>{p}</li>)}
      </ul>

      <h3>Use it on another device</h3>
      <p className="note">Your picks live in this browser. Send a link to carry them to another phone or laptop.</p>
      <div className="row wrap">
        <button className="save" onClick={share}>Share our picks</button>
        <input
          aria-label="Paste a share link"
          placeholder="Or paste a share link here"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <button className="small" disabled={!code.trim()} onClick={bringIn}>Add</button>
      </div>

      <h3>Every name you've rated</h3>
      {history.length === 0 ? (
        <p className="note">No names rated yet.</p>
      ) : (
        <ul className="history">
          {history.map(([name, reaction]) => {
            const saved = game.data.saved.includes(name);
            return (
              <li key={name}>
                <b>{name}</b>
                <span className={`verdict ${reaction}`} style={{ background: `var(--${reaction})` }}>{WORD[reaction]}</span>
                <button
                  className="link"
                  onClick={() => {
                    game.toggleSaved(name);
                    cue(saved ? "undo" : "save");
                  }}
                >
                  {saved ? "Remove from Saved" : "Save"}
                </button>
                <button
                  className="link"
                  onClick={() => {
                    game.unrate(name);
                    cue("undo");
                    toPlay();
                  }}
                >
                  Rate again
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {history.length > 0 && (
        <button
          className="link danger"
          onClick={() => {
            if (!confirm("Clear every rating, saved name and fresh idea on this device? This can't be undone.")) return;
            game.reset();
            say("Cleared. You're back to your written taste profile.");
          }}
        >
          Clear everything and start over
        </button>
      )}
    </section>
  );
}
