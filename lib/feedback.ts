"use client";

// The satisfying part: every action answers with sound (synthesized, no audio
// files), a color flash and particle burst (works on mute), and a vibration on
// phones that support it.

import type { Reaction } from "./taste";

export type Cue = Reaction | "undo" | "tap" | "fresh";

let ctx: AudioContext | undefined;
let soundOn = true;

export function setSoundOn(on: boolean) {
  soundOn = on;
}

function note(freq: number, at: number, dur: number, type: OscillatorType = "triangle", vol = 0.16, slideTo?: number) {
  const c = ctx!;
  const t = c.currentTime + at;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.03);
}

const SOUNDS: Record<Cue, () => void> = {
  like: () => [523, 659].forEach((f, i) => note(f, i * 0.08, 0.22)), // two-note rise
  nope: () => note(170, 0, 0.16, "sine", 0.22, 95), // soft thud
  closer: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.06, 0.2)), // quick climb
  further: () => note(420, 0, 0.32, "triangle", 0.14, 110), // slide away
  save: () => {
    [523, 659, 784, 988, 1319].forEach((f, i) => note(f, i * 0.07, 0.5, "triangle", 0.13));
    [2093, 2637].forEach((f, i) => note(f, 0.36 + i * 0.09, 0.4, "sine", 0.05)); // shimmer
  },
  undo: () => note(620, 0, 0.14, "sine", 0.12, 380),
  tap: () => note(880, 0, 0.04, "sine", 0.06),
  fresh: () => [784, 988, 1175, 1568].forEach((f, i) => note(f, i * 0.09, 0.3, "sine", 0.09)),
};

const BUZZ: Partial<Record<Cue, number | number[]>> = {
  like: 18,
  nope: 30,
  closer: [14, 40, 14],
  further: 55,
  save: [18, 50, 18, 50, 40],
  undo: 10,
};

export const COLOR: Record<Reaction, string> = {
  further: "var(--further)",
  nope: "var(--nope)",
  like: "var(--like)",
  closer: "var(--closer)",
  save: "var(--save)",
};

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function cue(kind: Cue) {
  const buzz = BUZZ[kind];
  if (buzz && "vibrate" in navigator) navigator.vibrate(buzz);
  if (!soundOn) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    SOUNDS[kind]();
  } catch {
    // No audio available: the visual feedback still plays.
  }
}

export function flash(reaction: Reaction) {
  const layer = document.getElementById("fx");
  if (!layer) return;
  const el = document.createElement("div");
  el.className = "flash";
  el.style.background = COLOR[reaction];
  layer.append(el);
  el.animate([{ opacity: 0.42 }, { opacity: 0 }], { duration: 520, easing: "ease-out" }).onfinish = () => el.remove();
}

export function burst(x: number, y: number, reaction: Reaction) {
  const layer = document.getElementById("fx");
  if (!layer || calm()) return;
  const count = reaction === "save" ? 30 : reaction === "closer" ? 18 : 12;
  const spread = reaction === "save" ? 210 : 130;
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.className = reaction === "save" && i % 2 ? "bit star" : "bit";
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.background = i % 3 === 2 ? "var(--ink)" : COLOR[reaction];
    layer.append(p);
    const angle = Math.random() * Math.PI * 2;
    const dist = spread * (0.45 + Math.random() * 0.55);
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - (reaction === "further" || reaction === "nope" ? -40 : 50);
    p.animate(
      [
        { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${Math.random() * 540}deg) scale(0.2)`, opacity: 0 },
      ],
      { duration: 560 + Math.random() * 420, easing: "cubic-bezier(.15,.7,.3,1)" },
    ).onfinish = () => p.remove();
  }
}

export function exitMotion(reaction: Reaction, card: HTMLElement): { transform: string; duration: number } {
  if (calm()) return { transform: card.style.transform || "none", duration: 160 };
  if (reaction === "save") {
    // Fly into the Saved tab.
    const tab = document.getElementById("tab-saved")?.getBoundingClientRect();
    const box = card.getBoundingClientRect();
    if (tab) {
      const dx = tab.left + tab.width / 2 - (box.left + box.width / 2);
      const dy = tab.top + tab.height / 2 - (box.top + box.height / 2);
      return { transform: `translate(${dx}px, ${dy}px) scale(0.06) rotate(10deg)`, duration: 520 };
    }
  }
  const to: Record<Reaction, string> = {
    like: "translate(120vw, -8vh) rotate(26deg)",
    nope: "translate(-120vw, -8vh) rotate(-26deg)",
    closer: "translate(70vw, -110vh) rotate(16deg)",
    further: "translate(-50vw, 110vh) rotate(-34deg) scale(0.6)",
    save: "translate(0, -110vh) scale(0.3)",
  };
  return { transform: to[reaction], duration: 380 };
}
