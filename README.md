# Clyde

A parody website for Clyde, the AI assistant raised on the bayou. Helpful, honest, and always asking if you've eaten.

Clyde is a joke. It is not a real product and is not affiliated with any AI company.

## How it works

It's a Cloudflare Worker (`wrangler.jsonc`) that does two things:

- Serves the static site in `public/` (plain HTML/CSS/JS, no build step).
- Answers `POST /api/chat` (`src/worker.js`) with a small Workers AI model (`@cf/meta/llama-3.1-8b-instruct-fast`) role-playing Clyde. No API key: it uses the Cloudflare account's Workers AI allowance.

Guardrails in the Worker: a system prompt that keeps Clyde short, in character and family friendly, replies capped at 180 tokens, messages capped at 400 characters and the last 8 turns, a rate limit of 8 messages per minute per visitor, and requests only accepted from the site's own pages.

If the API is down (or you open the page as a plain file), the suggested-question buttons fall back to Clyde's canned answers.

## Run it locally

```sh
npm install
npx wrangler login   # Workers AI always runs on Cloudflare, even in dev
npm run dev          # http://localhost:8787
```

For just the page with no live model: `cd public && python3 -m http.server 8000`.

## Deploy

Every push to `main` deploys through Cloudflare Workers Builds (`npx wrangler deploy`).

## Files

- `public/index.html`: the whole page
- `public/styles.css`: the Dancehall Poster look
- `public/chat.js`: the chat box (edit `SCRIPT` to change the suggested questions and their fallback answers)
- `public/gator.svg`: Clyde himself
- `src/worker.js`: the chat API, model choice and Clyde's system prompt
- `wrangler.jsonc`: Worker config (assets, AI binding, rate limit)
