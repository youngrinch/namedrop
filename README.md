# Namedrop

A name game for Jordan and Elyse. A name comes up on a "HELLO my name is" sticker, you react, and the picks move closer to your taste with every reaction.

## How it works

- **Five reactions.** Further (straying from our taste), Nope, Like, Closer (closer to what we're thinking), and Save. Swipe left for Nope, right for Like, up to Save. On a laptop: arrow keys, S to save, Z to undo.
- **Taste profile.** Each name carries traits: style, popularity, syllables, ending sound. Reactions raise or lower those traits, and the next card is drawn from the best matches. Every sixth card is a wildcard so the profile keeps learning.
- **Starting point.** The first cards come from your written taste profile, encoded in `lib/taste.ts` (`PRIOR_RULES`) and `lib/names.ts` (`SEEDS`, `BLOCKED`).
- **Name pool.** 418 names in `lib/names.ts`, one per line, easy to add to. The US top 20 and your ruled-out names never appear.
- **Fresh ideas.** Asks an AI model for new names based on what you've liked, through Vercel AI Gateway.
- **Saved.** Names you keep, shown with June as a middle name.
- **Sharing.** Picks live in the browser. "Share our picks" (under Our taste) makes a link that carries them to another device.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # checks the name data and that the engine learns
```

## Deploy

1. Push this folder to a GitHub repo.
2. In Vercel, choose Add New > Project and import the repo. No settings to change.
3. Fresh ideas uses AI Gateway, which signs in automatically on Vercel. If the button says it isn't switched on, enable AI Gateway for the team. To use it locally, copy `.env.example` to `.env.local` and add a key.

## Popularity data

Bands come from US Social Security data for babies born in 2025. Top-1,000 membership and the top 25 are exact; the bands inside the top 1,000 (top 50, 100, 200, 500) are close estimates.

## Adding a theme later

Colors for the girl theme are two variables under `[data-theme="girl"]` in `app/globals.css`. A second theme needs its own block there and its own name pool.
