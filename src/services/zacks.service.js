import * as cheerio from "cheerio";

const BASE_URL = "https://www.zacks.com/stock/quote/";
const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

// In-memory TTL cache so repeat ticker requests skip the upstream scrape.
// Free-tier instances spin down after ~15 min idle, so a short TTL keeps us
// fast without adding any paid infrastructure.
const CACHE_TTL_MS = 60_000;
const cache = new Map();

export const fetchZacksQuote = async (ticker) => {
  const cached = cache.get(ticker);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.data;
  }

  const url = `${BASE_URL}${encodeURIComponent(ticker)}/dashboard`;

  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT },
  });
  const html = await response.text();
  const $ = cheerio.load(html);

  const rankText = $("div.zr_rankbox")
    .first()
    .find(".rank_view")
    .first()
    .text()
    .trim();
  const rank = parseInt(rankText, 10);

  const scores = $("div.zr_rankbox.composite_group p.rank_view .composite_val")
    .map((_, el) => $(el).text().trim())
    .get()
    .filter(Boolean);
  const [value, growth, momentum, vgm] = scores;

  if (Number.isNaN(rank) || !value || !growth || !momentum || !vgm) {
    return null;
  }

  const data = { ticker, rank, value, growth, momentum, vgm };
  cache.set(ticker, { data, fetchedAt: Date.now() });
  return data;
};
