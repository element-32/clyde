# Clyde

A parody website for Clyde, the AI assistant raised on the bayou. Helpful, honest, and always asking if you've eaten.

Clyde is a joke. It is not a real product and is not affiliated with any AI company.

## Run it locally

It's a plain static site, no build step. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

## Deploy (Cloudflare Pages)

1. In the Cloudflare dashboard, go to Workers & Pages, create a Pages project, and connect this GitHub repo.
2. Framework preset: None. Build command: leave empty. Output directory: `/`.
3. Every push to `main` deploys; every other branch gets its own preview URL.

## Files

- `index.html`: the whole page
- `styles.css`: the Dancehall Poster look
- `chat.js`: the scripted "Talk to Clyde" demo (edit the `SCRIPT` list to add jokes)
- `gator.svg`: Clyde himself
