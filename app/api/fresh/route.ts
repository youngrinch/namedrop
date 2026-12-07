// Fresh ideas: asks an AI model for new names based on the learned taste.
// Runs through Vercel AI Gateway. On Vercel it signs in automatically; for
// local use, put AI_GATEWAY_API_KEY in .env.local.

import { generateText } from "ai";
import { BLOCKED, NameEntry, POOL, TAGS } from "@/lib/names";

const MODEL = process.env.AI_MODEL ?? "anthropic/claude-sonnet-5.5";

const PROFILE = `Jordan and Elyse are naming their daughter. Their written taste profile:
- Uncommon but somewhat familiar. Not weird, not niche.
- Top-200 popularity is fine. Avoid roughly the top 20 most popular US girl names (Olivia and Sophie are the right feel but too popular).
- Open to unisex names that work for a boy or a girl (for example Parker).
- Open to a name with Chinese roots, as long as it also reads seamlessly as a European/American name and is not obviously Chinese (Lina works).
- Hard no: old-English or novel-sounding names (Fiona, Margot).
- Hard no: traditionally "normal" names (Lauren, Jennifer, Melissa, Rebecca).
- Already ruled out: Reese, Sloane, Kaia, Sienna, Camden.`;

const list = (v: unknown, max: number): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.length < 60).slice(0, max) : [];

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const saved = list(body.saved, 60);
  const liked = list(body.liked, 40);
  const disliked = list(body.disliked, 40);
  const toward = list(body.toward, 10);
  const away = list(body.away, 10);
  const seen = new Set([...POOL.map((e) => e.name), ...list(body.seen, 800)].map((n) => n.toLowerCase()));

  const prompt = `${PROFILE}

What their ratings in the app show so far:
- Saved (favorites): ${saved.join(", ") || "none yet"}
- Liked: ${liked.join(", ") || "none yet"}
- Passed on: ${disliked.join(", ") || "none yet"}
- Leaning toward: ${toward.join("; ") || "unknown"}
- Leaning away from: ${away.join("; ") || "unknown"}

Suggest 16 first names for a girl they have not seen that fit this taste. Weigh the saved and liked names most. Real, usable names only: no invented spellings. Clearly feminine names by default; at most 2 of the 16 may be unisex, and none that are mainly boy names.

They have already seen these, so do not repeat any: ${[...seen].join(", ")}

Reply with only a JSON array. Each item:
{"name": "Capitalized", "band": "A-F", "syll": number, "origin": "one or two words", "meaning": "short lowercase meaning", "tags": ["..."]}
band is current US popularity for girls: A = top 50, B = top 100, C = top 200, D = top 500, E = top 1000, F = rarer.
tags: 2 to 4 from this list only: ${TAGS.join(", ")}.
(crossover = also works as a Chinese name; intl = international; june = summery or month-like; y2k = popular in the 2000s; storybook = literary or old-fashioned romantic; frilly = long and ornate; crisp = short and punchy.)`;

  let text: string;
  try {
    ({ text } = await generateText({ model: MODEL, prompt, maxOutputTokens: 2500 }));
  } catch (err) {
    // Say what actually went wrong, so it can be fixed from the app.
    console.error("fresh ideas failed", err);
    const detail = err instanceof Error ? `${err.name}: ${err.message}`.slice(0, 220) : "unknown error";
    const signIn = /authenticat|unauthorized|oidc|api key|401/i.test(detail);
    return Response.json(
      {
        error: signIn
          ? "Fresh ideas can't sign in to AI Gateway. Add AI_GATEWAY_API_KEY to this project's environment variables in Vercel, then redeploy."
          : `Fresh ideas failed. ${detail}`,
      },
      { status: 503 },
    );
  }

  const tagSet = new Set<string>(TAGS);
  let raw: unknown = [];
  try {
    raw = JSON.parse(text.slice(text.indexOf("["), text.lastIndexOf("]") + 1));
  } catch {
    // Handled below as "no usable names".
  }
  const names: NameEntry[] = (Array.isArray(raw) ? raw : [])
    .filter(
      (e) =>
        e && typeof e.name === "string" && /^[A-Z][a-z]{1,13}$/.test(e.name) &&
        !seen.has(e.name.toLowerCase()) && !BLOCKED.has(e.name.toLowerCase()) &&
        typeof e.origin === "string" && typeof e.meaning === "string" && Array.isArray(e.tags),
    )
    .map((e) => ({
      name: e.name,
      band: "ABCDEF".includes(e.band) && e.band.length === 1 ? e.band : "F",
      syll: Math.min(5, Math.max(1, Math.round(Number(e.syll)) || 2)),
      origin: e.origin.slice(0, 40),
      meaning: e.meaning.slice(0, 80),
      tags: e.tags.filter((t: unknown) => typeof t === "string" && tagSet.has(t)),
    }))
    .filter((e) => e.tags.length > 0)
    .slice(0, 12);

  if (!names.length) return Response.json({ error: "No usable names came back. Try again." }, { status: 502 });
  return Response.json({ names });
}
