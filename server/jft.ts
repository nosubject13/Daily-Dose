export interface JFTContent {
  date: string;
  title: string;
  page: string;
  quote: string;
  source: string;
  reading: string;
  justForToday: string;
}

function plainText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;|&#34;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/[ \t]+/g, " ")
    .split("\n")
    .map(line => line.trim())
    .filter(Boolean)
    .join("\n\n")
    .trim();
}

export function parseJFT(html: string): JFTContent | null {
  // The source includes a commented-out copy of the reading; only use the visible table.
  const visibleHtml = html.replace(/<!--[\s\S]*?-->/g, "");
  const rows = Array.from(visibleHtml.matchAll(/<td\b([^>]*)>([\s\S]*?)<\/td>/gi));
  const date = plainText(visibleHtml.match(/<h2\b(?![^>]*class=["']heading1["'])[^>]*>([\s\S]*?)<\/h2>/i)?.[1] || "");
  const title = plainText(
    visibleHtml.match(/<h2\b[^>]*class=["']heading1["'][^>]*>([\s\S]*?)<\/h2>/i)?.[1] ||
    visibleHtml.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || "",
  );
  const page = visibleHtml.match(/>Page\s+(\d+)/i)?.[1] || "";

  const quoteIndex = rows.findIndex(([, attrs, body]) =>
    /align=["']left["']/i.test(attrs) && /^\s*["“]\s*<i\b/i.test(body),
  );
  const justForTodayIndex = rows.findIndex(([, , body]) =>
    /<(?:b|strong)\b[^>]*>\s*Just for Today:\s*<\/(?:b|strong)>/i.test(body),
  );
  const quote = quoteIndex >= 0
    ? plainText(rows[quoteIndex][2]).replace(/^["“]\s*|\s*["”]$/g, "")
    : "";
  const source = quoteIndex >= 0
    ? plainText(rows.slice(quoteIndex + 1).find(([, attrs]) => /align=["']center["']/i.test(attrs))?.[2] || "")
    : "";
  const reading = rows
    .slice(quoteIndex + 1, justForTodayIndex >= 0 ? justForTodayIndex : undefined)
    .filter(([, attrs]) => /align=["']left["']/i.test(attrs))
    .map(([, , body]) => plainText(body))
    .filter(Boolean)
    .join("\n\n");
  const justForToday = justForTodayIndex >= 0
    ? plainText(rows[justForTodayIndex][2]).replace(/^Just for Today:\s*/i, "")
    : "";

  if (!date || !title || !reading || !justForToday || quoteIndex < 0 || justForTodayIndex < 0) {
    return null;
  }
  return { date, title, page, quote, source, reading, justForToday };
}