# Wishly — interactive birthday surprise links

Sender enters receiver name, age, their own name (+ optional letter, reasons, photos, theme).
They preview the surprise, then get a private link (`/s/<id>`) to send on WhatsApp etc.

## Run locally
```bash
# 1) API (port 4000). Uses a JSON file store unless MONGODB_URI is set.
cd server && npm install && npm start

# 2) Frontend dev server (port 5173, proxies /api and /uploads to :4000)
cd client && npm install && npm run dev
```

## Production
```bash
cd client && npm run build      # outputs client/dist
cd ../server && npm start       # serves API + built client on :4000
```
Env vars: `PORT`, `MONGODB_URI`, `MONGODB_DB` (default `moments`).

## Before going public (important)
- With `MONGODB_URI` set, surprises AND photos are stored in MongoDB, so they survive Render restarts/redeploys.
  Without it the server falls back to local files (fine for dev only). Atlas free tier = 512 MB (~250 surprises with photos);
  move photos to Cloudinary / S3 if you outgrow it.
- Step-by-step hosting guide: see `DEPLOY.md`.
- Rename the product in `client/src/lib/config.js` (`BRAND`) and `client/index.html`.
- Add moderation/abuse handling (reporting, link expiry) if open to the public.

## Structure
- `server/index.js` — Express API, validation, rate limiting, uploads, Mongo/JSON storage
- `client/src/experience/` — the surprise: `Experience.jsx` + `scenes/*` (gate, loading, heart pull, reveal, cake, balloons, letter, photos, finale)
- `client/src/lib/audio.js` — synthesised sounds + music box "Happy Birthday" (no copyrighted audio)
- `client/src/pages/` — landing, create form, preview/play, share
