# Stock-API

A simple stock web scraper that pulls Zacks Rank and Style Scores (Value, Growth, Momentum, VGM) for a ticker. No database — every request fetches live data from [zacks.com](https://www.zacks.com).

## Requirements

- Node.js >= 20
- `curl` on PATH (used to fetch Zacks pages)

## Setup

```sh
npm install
npm start        # serves on http://localhost:1234 (or $PORT)
npm run dev      # same, with auto-reload via node --watch
```

## Usage

```sh
curl "http://localhost:1234/zacks?t=AAPL"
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

| Endpoint  | Description                              |
| --------- | ---------------------------------------- |
| `GET /zacks?t=TICKER` | Zacks rank + style scores for a ticker |
| `GET /health`         | Health check (`{ "status": "ok" }`)      |

## Project structure

```
src/
  server.js                 # entry point: starts the HTTP server
  app.js                    # Express app factory (middleware, routes, errors)
  controllers/
    zacks.controller.js     # request validation + response shaping
  services/
    zacks.service.js        # Zacks page fetch + HTML scraping
  routes/
    zacks.routes.js         # GET /zacks route definition
```
