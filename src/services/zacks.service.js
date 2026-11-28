import { execFile } from "node:child_process";
import * as cheerio from "cheerio";

const BASE_URL = "https://www.zacks.com/stock/quote/";
const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

/**
 * Download page HTML via the `curl` binary. Zacks sits behind Imperva
 * bot protection that blocks Node's TLS stack, while curl's TLS
 * fingerprint is accepted — hence this instead of axios/fetch.
 */
const downloadPage = (url) =>
  new Promise((resolve, reject) => {
    execFile(
      "curl",
      ["-sL", "--max-time", "20", "-A", USER_AGENT, url],
      { maxBuffer: 10 * 1024 * 1024 },
      (err, stdout) => {
        if (err) {
          reject(new Error(`Failed to fetch ${url}: ${err.message}`));
        } else {
          resolve(stdout);
        }
      }
    );
  });

/**
 * Fetch the Zacks rank + style scores for a ticker, live from zacks.com.
 * Returns { ticker, rank, value, growth, momentum, vgm } or null when the
 * page has no usable data (e.g. unknown ticker).
 *
 * Note: the page also contains a static A/A/A/A *example* table inside a
 * hidden tooltip — the real scores live in the `p.rank_view` paragraph,
 * so the selectors below deliberately target only that element.
 */
export const fetchZacksQuote = async (ticker) => {
  const url = `${BASE_URL}${encodeURIComponent(ticker)}/dashboard`;
  const html = await downloadPage(url);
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

  return { ticker, rank, value, growth, momentum, vgm };
};
