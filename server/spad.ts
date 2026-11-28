export interface SPADContent {
  date: string;
  title: string;
  quote: string;
  source: string;
  reading: string;
  reflection: string;
}

function cleanText(html: string): string {
  return html
    .replace(/<br\s*\/?>|<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&amp;/gi, "&")
    .replace(/[ \t]+/g, " ")
    .split("\n")
    .map(line => line.trim())
    .filter(Boolean)
    .join("\n\n");
}

export function parseSPAD(html: string): SPADContent | null {
  const visible = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "");
  // Never use the whole document as a fallback: it can contain executable code.
  const table = visible.match(/<table\b[^>]*>[\s\S]*?<\/table>/gi)
    ?.find(table => /class\s*=\s*["']heading1["']/i.test(table));
  if (!table) return null;
  const rows = Array.from(table.matchAll(/<td\b([^>]*)>([\s\S]*?)<\/td>/gi));
  const titleRow = rows.findIndex(([, , body]) => /class\s*=\s*["']heading1["']/i.test(body));
  const quoteRow = rows.findIndex(([, , body], index) => index > titleRow && /<i\b/i.test(body));
  const separatorRow = rows.findIndex(([, , body], index) =>
    index > quoteRow && /^[-—–\s]+$/.test(cleanText(body)),
  );
  if (titleRow < 0 || quoteRow < 0 || separatorRow < 0) return null;
  const leftRows = (start: number, end?: number) => rows.slice(start, end)
    .filter(([, attrs]) => /\balign\s*=\s*["']left["']/i.test(attrs))
    .map(([, , body]) => cleanText(body))
    .filter(Boolean)
    .join("\n\n");
  const content: SPADContent = {
    date: cleanText(rows.slice(0, titleRow).find(([, , body]) => /<h2\b/i.test(body))?.[2] || ""),
    title: cleanText(rows[titleRow][2]),
    quote: cleanText(rows[quoteRow][2]).replace(/^["“]\s*|\s*["”]$/g, ""),
    source: cleanText(rows.slice(quoteRow + 1, separatorRow)
      .find(([, attrs]) => /\balign\s*=\s*["']center["']/i.test(attrs))?.[2] || ""),
    reading: leftRows(quoteRow + 1, separatorRow),
    reflection: leftRows(separatorRow + 1).replace(/^Just for Today:\s*/i, ""),
  };
  return content.date && content.title && content.reading && content.reflection ? content : null;
}
