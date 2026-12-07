// Fresh ideas: asks an AI model for new names based on the learned taste.
// Runs through Vercel AI Gateway. On Vercel it signs in automatically; for
// local use, put AI_GATEWAY_API_KEY in .env.local.

import { generateText, NoObjectGeneratedError, NoOutputGeneratedError, Output } from "ai";
import { z } from "zod";
import { BLOCKED, NameEntry, POOL, TAGS } from "@/lib/names";

const MODEL = process.env.AI_MODEL?.trim() || "openai/gpt-6-luna";
const CANDIDATE_COUNT = 16;
const MAX_NAMES = 12;
const candidateSchema = z.strictObject({
  name: z.string(),
  band: z.enum(["A", "B", "C", "D", "E", "F"]),
  syll: z.number().int().min(1).max(5),
  origin: z.string(),
  meaning: z.string(),
  tags: z.array(z.enum(TAGS)).min(2).max(4),
});
const nameOutput = Output.array({
  name: "fresh_names",
  element: candidateSchema,
  minItems: 1,
  maxItems: CANDIDATE_COUNT,
});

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
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ error: "Fresh ideas needs a JSON object." }, { status: 400 });
  }
  const saved = list(body.saved, 60);
  const liked = list(body.liked, 40);
  const disliked = list(body.disliked, 40);
  const toward = list(body.toward, 10);
  const away = list(body.away, 10);
  const excluded = new Set([
    ...BLOCKED,
    ...[...POOL.map((e) => e.name), ...list(body.seen, 800), ...saved, ...liked, ...disliked].map((name) => name.toLowerCase()),
  ]);

  const prompt = `${PROFILE}

What their ratings in the app show so far:
- Saved (favorites): ${saved.join(", ") || "none yet"}
- Liked: ${liked.join(", ") || "none yet"}
- Passed on: ${disliked.join(", ") || "none yet"}
- Leaning toward: ${toward.join("; ") || "unknown"}
- Leaning away from: ${away.join("; ") || "unknown"}

Suggest up to ${CANDIDATE_COUNT} distinct first names for a girl that fit this taste. Weigh the saved and liked names most. Use real names only, with no invented spellings. Prefer clearly feminine names. Include at most two unisex names and tag them "unisex". Exclude names mainly used for boys.

Exclude these names: ${[...excluded].join(", ")}

Use simple title case (A–Z letters only) for each name. Give a syllable count, a brief origin, and a short lowercase meaning.
Estimate US popularity for girls: A = ranks 21–50, B = 51–100, C = 101–200, D = 201–500, E = 501–1,000, F = outside the top 1,000. Avoid the top 20.
Choose 2 to 4 distinct tags per name.
(crossover = also works as a Chinese name; intl = international; june = summery or month-like; y2k = popular in the 2000s; storybook = literary or old-fashioned romantic; frilly = long and ornate; crisp = short and punchy.)`;

  let candidates: z.infer<typeof candidateSchema>[];
  try {
    const result = await generateText({
      model: MODEL,
      prompt,
      output: nameOutput,
      reasoning: "none",
      maxOutputTokens: 4096,
      maxRetries: 1,
      abortSignal: req.signal,
      timeout: 30_000,
      onStepEnd: ({ finishReason, rawFinishReason, usage, response, providerMetadata }) => {
        console.info("fresh ideas generation", {
          model: MODEL,
          responseId: response.id,
          generationId: providerMetadata?.gateway?.generationId,
          finishReason,
          rawFinishReason,
          inputTokens: usage.inputTokens,
          outputTokens: usage.outputTokens,
          reasoningTokens: usage.outputTokenDetails.reasoningTokens,
        });
      },
    });
    candidates = result.output;
  } catch (err) {
    const errorType = err instanceof Error ? err.name : "UnknownError";
    console.error("fresh ideas failed", { model: MODEL, errorType });
    if (NoObjectGeneratedError.isInstance(err) || NoOutputGeneratedError.isInstance(err)) {
      return Response.json({ error: "The AI couldn't finish a list of names. Try again." }, { status: 502 });
    }
    return Response.json({ error: "Fresh ideas is temporarily unavailable. Try again." }, { status: 503 });
  }

  const names: NameEntry[] = [];
  let unisexCount = 0;
  for (const candidate of candidates) {
    const name = candidate.name.trim();
    const key = name.toLowerCase();
    const origin = candidate.origin.trim().slice(0, 40);
    const meaning = candidate.meaning.trim().slice(0, 80);
    const tags = [...new Set(candidate.tags)];
    const unisex = tags.includes("unisex");
    if (!/^[A-Z][a-z]{1,13}$/.test(name) || excluded.has(key) || !origin || !meaning || tags.length < 2) continue;
    if (unisex && unisexCount >= 2) continue;

    names.push({ ...candidate, name, origin, meaning, tags });
    excluded.add(key);
    if (unisex) unisexCount++;
    if (names.length === MAX_NAMES) break;
  }

  if (!names.length) {
    console.warn("fresh ideas returned no new names", { model: MODEL, candidateCount: candidates.length });
    return Response.json({ error: "No usable names came back. Try again." }, { status: 502 });
  }
  return Response.json({ names });
}
