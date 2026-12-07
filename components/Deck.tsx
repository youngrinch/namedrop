"use client";

import { useEffect, useRef, useState } from "react";
import { burst, cue, exitMotion, flash } from "@/lib/feedback";
import { BAND_LABEL } from "@/lib/names";
import type { Game } from "@/lib/store";
import { leanings, Reaction, traitWords } from "@/lib/taste";
import { Icon } from "./Icon";

const SCALE: { reaction: Reaction; label: string; hint: string; keyHint: string }[] = [
  { reaction: "further", label: "Further", hint: "Straying from our taste", keyHint: "↓" },
  { reaction: "nope", label: "Nope", hint: "Not this one", keyHint: "←" },
  { reaction: "like", label: "Like", hint: "We like it", keyHint: "→" },
  { reaction: "closer", label: "Closer", hint: "Closer to what we're thinking", keyHint: "↑" },
];

const STAMP: Record<Reaction, string> = { further: "Further", nope: "Nope", like: "Like", closer: "Closer", save: "Saved" };

const KEYS: Record<string, Reaction> = {
  ArrowLeft: "nope",
  ArrowRight: "like",
  ArrowUp: "closer",
  ArrowDown: "further",
  s: "save",
  Enter: "save",
};

export function Deck({ game, say }: { game: Game; say: (text: string) => void }) {
  const { pick, data } = game;
  const card = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [stamp, setStamp] = useState<Reaction | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const rated = Object.keys(data.ratings).length;

  function react(reaction: Reaction, from?: HTMLElement) {
    const el = card.current;
    if (busy || !pick || !el) return;
    setBusy(true);
    setStamp(reaction);
    cue(reaction);
    flash(reaction);
    const box = (from ?? el).getBoundingClientRect();
    burst(box.left + box.width / 2, box.top + box.height / 2, reaction);
    const exit = exitMotion(reaction, el);
    const anim = el.animate(
      [{ transform: el.style.transform || "none", opacity: 1 }, { transform: exit.transform, opacity: reaction === "save" ? 0.6 : 0 }],
      { duration: exit.duration, delay: 170, easing: "cubic-bezier(.55,0,.85,.35)", fill: "forwards" },
    );
    anim.onfinish = () => {
      game.rate(pick.entry.name, reaction);
      setStamp(null);
      setBusy(false);
      const total = rated + 1;
      if (total === 10) say("10 names in. Picks are starting to follow your taste.");
      if (total === 25) say("25 names in. Your taste profile is getting sharp.");
      if (total === 50) say("50 names in. Check Our taste to see what you lean toward.");
    };
  }

  function undo() {
    if (busy) return;
    const name = game.undo();
    if (name) {
      cue("undo");
      say(`${name} is back.`);
    }
  }

  // Keyboard: arrows for the four-way scale, S to save, Z to undo.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || target.closest("input, textarea")) return;
      if (e.key === "Enter" && target.closest("button, a")) return; // Enter presses the focused button instead
      if (KEYS[e.key]) {
        e.preventDefault();
        react(KEYS[e.key]);
      } else if (e.key === "z" || e.key === "Backspace") undo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Swipe: right to like, left for nope, up to save.
  function swipeTarget(dx: number, dy: number): Reaction | null {
    if (dy < -90 && Math.abs(dx) < 70) return "save";
    if (dx > 70) return "like";
    if (dx < -70) return "nope";
    return null;
  }
  function onMove(e: React.PointerEvent) {
    if (!drag.current || !card.current) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    card.current.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 16}deg)`;
    setStamp(swipeTarget(dx, dy));
  }
  function onUp(e: React.PointerEvent) {
    if (!drag.current || !card.current) return;
    const target = swipeTarget(e.clientX - drag.current.x, e.clientY - drag.current.y);
    drag.current = null;
    if (target) return react(target);
    card.current.style.transition = "transform .35s cubic-bezier(.2,1.4,.4,1)";
    card.current.style.transform = "";
    setStamp(null);
  }

  async function askFresh() {
    if (loading) return;
    setLoading(true);
    cue("tap");
    try {
      const { toward, away } = leanings(game.weights);
      const by = (rs: Reaction[]) => Object.entries(data.ratings).filter(([, r]) => rs.includes(r)).map(([n]) => n);
      const res = await fetch("/api/fresh", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          saved: data.saved,
          liked: by(["like", "closer", "save"]).slice(-40),
          disliked: by(["nope", "further"]).slice(-40),
          toward: toward.map(([t]) => traitWords(t)),
          away: away.map(([t]) => traitWords(t)),
          seen: [...Object.keys(data.ratings), ...data.extra.map((e) => e.name)],
        }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      const added = game.addFresh(body.names);
      cue("fresh");
      say(added ? `${added} fresh ideas added. They're up next.` : "No new names came back. Try again after a few more ratings.");
    } catch (err) {
      say(err instanceof Error && err.message ? err.message : "Fresh ideas couldn't load. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const stage =
    rated === 0 ? "Starting from your written taste profile"
    : rated < 10 ? `Learning your taste: ${rated} rated`
    : rated < 30 ? `Getting sharper: ${rated} rated`
    : `Dialed in: ${rated} rated`;

  return (
    <section className="play">
      <div className="tuning" aria-live="polite">
        <span>{stage}</span>
        <div className="tuning-bar"><i style={{ width: `${Math.min(100, (rated / 30) * 100)}%` }} /></div>
      </div>

      <div className="stage">
        <div className="tag ghost g2" aria-hidden />
        <div className="tag ghost g1" aria-hidden />
        {pick ? (
          <div
            key={pick.entry.name}
            ref={card}
            className="tag card"
            onPointerDown={(e) => {
              if (busy) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              e.currentTarget.style.transition = "none";
              drag.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <div className="tag-band">
              <b>HELLO</b>
              <span>my name is</span>
            </div>
            <div className="tag-body">
              <h1 style={{ fontSize: `clamp(2rem, ${Math.min(17, 80 / pick.entry.name.length)}vw, ${Math.min(4.6, 28 / pick.entry.name.length)}rem)` }}>
                {pick.entry.name}
              </h1>
              {pick.entry.name !== "June" && <p className="middle">{pick.entry.name} June</p>}
              <p className="meaning">
                {pick.entry.origin}: {pick.entry.meaning}
              </p>
              <ul className="chips">
                <li>{BAND_LABEL[pick.entry.band]}</li>
                <li>{pick.entry.syll === 1 ? "1 syllable" : `${pick.entry.syll} syllables`}</li>
                {pick.entry.tags.includes("unisex") && <li>Unisex</li>}
                {pick.entry.tags.includes("crossover") && <li>Works in Chinese</li>}
                {pick.entry.ai && <li className="chip-fresh">Fresh idea</li>}
              </ul>
              <div className="match">
                <div className="match-bar"><i style={{ width: `${pick.match}%` }} /></div>
                <p>
                  <b>{pick.match}% match.</b>{" "}
                  {pick.wildcard
                    ? "A wildcard, to test a different style."
                    : pick.why.length
                      ? `You lean toward ${pick.why.map(traitWords).join(" and ")}.`
                      : "A new direction to try."}
                </p>
              </div>
            </div>
            {stamp && <div className="stamp" style={{ color: `var(--${stamp})` }}>{STAMP[stamp]}</div>}
          </div>
        ) : (
          <div className="tag card empty">
            <div className="tag-band"><b>THAT'S</b><span>every name in the deck</span></div>
            <div className="tag-body">
              <p>You've rated all {rated} names. Ask for fresh ideas built from your taste, or open Our taste to rate a name again.</p>
            </div>
          </div>
        )}
      </div>

      <div className="controls">
        <div className="scale">
          {SCALE.map((s) => (
            <button
              key={s.reaction}
              className={`react ${s.reaction}`}
              title={s.hint}
              aria-label={`${s.label}: ${s.hint}`}
              disabled={!pick}
              onClick={(e) => react(s.reaction, e.currentTarget)}
            >
              <Icon name={s.reaction} />
              <span>{s.label}</span>
              <kbd>{s.keyHint}</kbd>
            </button>
          ))}
        </div>
        <div className="scale-ends" aria-hidden>
          <span>less like this</span>
          <span>more like this</span>
        </div>
        <div className="row">
          <button className="small stack" onClick={undo} disabled={!rated}>
            <Icon name="undo" /> Undo
          </button>
          <button className="save" disabled={!pick} onClick={(e) => react("save", e.currentTarget)}>
            <Icon name="save" /> Save this name <kbd>S</kbd>
          </button>
          <button className="small stack" onClick={askFresh} disabled={loading}>
            <Icon name="fresh" /> {loading ? "Thinking" : "Fresh ideas"}
          </button>
        </div>
      </div>
    </section>
  );
}
