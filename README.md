# Stock-API

A simple stock web scraper that pulls Zacks Rank and Style Scores (Value, Growth, Momentum, VGM) for a ticker. No database — every request fetches live data from [zacks.com](https://www.zacks.com).

**Live demo:** [https://stock-api-4fpn.onrender.com](https://stock-api-4fpn.onrender.com)

## Requirements

- Node.js >= 20
- `curl` on PATH (only for local testing; the deployed service uses native `fetch`)

## Setup

```sh
npm install
npm start        # serves on http://localhost:1234 (or $PORT)
npm run dev      # same, with auto-reload via node --watch
```

## Usage

### Local

```sh
curl "http://localhost:1234/zacks?t=AAPL"
```

### Live (Render free tier)

```sh
curl "https://stock-api-4fpn.onrender.com/zacks?t=AAPL"
```

```json
{
  "ticker": "AAPL",
  "rank": 3,
  "value": "F",
  "growth": "B",
  "momentum": "D",
  "vgm": "D"
}
```

### Example tickers

```sh
# Apple
curl "https://stock-api-4fpn.onrender.com/zacks?t=AAPL"

# Microsoft
curl "https://stock-api-4fpn.onrender.com/zacks?t=MSFT"

# Tesla
curl "https://stock-api-4fpn.onrender.com/zacks?t=TSLA"

# Alphabet
curl "https://stock-api-4fpn.onrender.com/zacks?t=GOOGL"

# NVIDIA
curl "https://stock-api-4fpn.onrender.com/zacks?t=NVDA"

# Health check
curl "https://stock-api-4fpn.onrender.com/health"
# => {"status":"ok"}
```

### In a browser / JS

```js
const res = await fetch("https://stock-api-4fpn.onrender.com/zacks?t=AAPL");
const data = await res.json();
console.log(data.rank, data.value, data.growth, data.momentum, data.vgm);
```

| Endpoint  | Description                              |
| --------- | ---------------------------------------- |
| `GET /zacks?t=TICKER` | Zacks rank + style scores for a ticker |
| `GET /health`         | Health check (`{ "status": "ok" }`)      |

## Performance

Responses are cached in memory for 60 seconds. Repeat requests for the same ticker within that window return in **~180ms**; fresh scrapes from Zacks take **~500–800ms**.

> Note: the free Render instance spins down after ~15 minutes of inactivity. The first request after a cold start can take ~30s while the service boots, then normal latency resumes.

## Project structure

```
src/
  server.js                 # entry point: starts the HTTP server
  app.js                    # Express app factory (middleware, routes, errors)
  controllers/
    zacks.controller.js     # request validation + response shaping
  services/
    zacks.service.js        # Zacks page fetch + HTML scraping + in-memory cache
  routes/
    zacks.routes.js         # GET /zacks route definition
render.yaml                 # Render blueprint (free tier, auto-deploy)
```