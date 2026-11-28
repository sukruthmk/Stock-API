import { fetchZacksQuote } from "../services/zacks.service.js";

/**
 * GET /zacks?t=TICKER — scrape Zacks live and return the quote.
 * No persistence: every request fetches fresh data.
 */
export const getZacksQuote = async (req, res, next) => {
  try {
    const ticker = (req.query.t ?? "").toString().trim().toUpperCase();
    if (!ticker) {
      return res
        .status(400)
        .json({ error: "Missing required query parameter: t (ticker symbol)" });
    }

    const quote = await fetchZacksQuote(ticker);
    if (!quote) {
      return res
        .status(404)
        .json({ error: `No Zacks data found for ticker "${ticker}"` });
    }

    res.json(quote);
  } catch (err) {
    next(err);
  }
};
