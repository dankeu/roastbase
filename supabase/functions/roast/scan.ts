import { DOMParser, type Element } from "jsr:@b-fuze/deno-dom@0.1.56";

export type Signals = {
  requested_url: string;
  final_url: string;
  status: number;
  load_ms: number;
  bytes: number;
  title: string | null;
  meta_description: string | null;
  og_title: string | null;
  og_image: boolean;
  favicon: boolean;
  viewport: boolean;
  html_lang: string | null;
  h1: string[];
  h2: string[];
  ctas: string[];
  cta_count: number;
  first_cta: string | null;
  forms: { inputs: number }[];
  social_proof: string[];
  pricing_mentioned: boolean;
  nav_links: number;
  images: number;
  images_missing_alt: number;
  word_count: number;
  thin_content: boolean;
  used_renderer: boolean;
  text: string;
};

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Roastbase/1.0";
const MAX_BYTES = 500_000;
const CTA_WORDS =
  /\b(sign ?up|get started|start|try|book|buy|join|download|subscribe|request|demo|free|contact|order|install|create|launch|apply|register|waitlist)\b|시작|가입|무료|구매|신청|다운로드|체험|문의|예약/i;
const PROOF_WORDS: [string, RegExp][] = [
  ["testimonials", /testimonial|what (our )?(customers|users|people) say|후기|리뷰/i],
  ["trusted by / logos", /trusted by|used by|loved by|backed by|as seen (in|on)|featured in|고객사|함께하는/i],
  ["ratings / stars", /★|⭐|\b\d(\.\d)?\s?\/\s?5\b|\bstars?\b|product hunt|g2|capterra|별점/i],
  ["user numbers", /\b\d[\d,.]*\s?(k|m|\+)?\s?(users|customers|teams|companies|developers|downloads|members)\b|\d[\d,.]*\s?(명|개 팀|개 기업)/i],
];

export class ScanError extends Error {
  constructor(message: string, public ko: string) {
    super(message);
  }
}

export function validateUrl(raw: string): URL {
  let u: URL;
  try {
    u = new URL(/^https?:\/\//i.test(raw.trim()) ? raw.trim() : `https://${raw.trim()}`);
  } catch {
    throw new ScanError("That doesn't look like a URL.", "URL 형식이 아닌 것 같아요.");
  }
  if (!/^https?:$/.test(u.protocol)) throw new ScanError("Only http(s) URLs, chef.", "http(s) 주소만 받아요, 셰프님.");
  const h = u.hostname.toLowerCase();
  if (
    h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || !h.includes(".") ||
    /^(127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h) || h.startsWith("[")
  ) throw new ScanError("Nice try. Public URLs only.", "좋은 시도였어요. 공개된 URL만 됩니다.");
  return u;
}

async function fetchCapped(
  url: string,
  timeoutMs: number,
  accept = "text/html,*/*",
  extra: Record<string, string> = {},
) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: ctrl.signal,
      headers: { "user-agent": UA, accept, "accept-language": "en-US,en;q=0.9,ko;q=0.8", ...extra },
    });
    const reader = res.body?.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    if (reader) {
      while (size < MAX_BYTES) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        size += value.length;
      }
      reader.cancel().catch(() => {});
    }
    const buf = new Uint8Array(size);
    let off = 0;
    for (const c of chunks) { buf.set(c.subarray(0, Math.min(c.length, size - off)), off); off += c.length; if (off >= size) break; }
    return { res, body: new TextDecoder().decode(buf), bytes: size };
  } finally {
    clearTimeout(t);
  }
}

const clean = (s: string | null | undefined, max = 200) =>
  (s ?? "").replace(/\s+/g, " ").trim().slice(0, max) || null;

function uniq(arr: (string | null)[], max: number) {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of arr) {
    if (!s) continue;
    const k = s.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(s);
    if (out.length >= max) break;
  }
  return out;
}

async function renderWithJina(url: string): Promise<string | null> {
  try {
    const key = Deno.env.get("JINA_API_KEY");
    const { res, body } = await fetchCapped(
      `https://r.jina.ai/${url}`,
      15_000,
      "text/plain",
      key ? { authorization: `Bearer ${key}` } : {},
    );
    if (!res.ok) return null;
    // Jina prefixes metadata; keep the markdown content.
    const idx = body.indexOf("Markdown Content:");
    return (idx >= 0 ? body.slice(idx + 17) : body).trim();
  } catch {
    return null;
  }
}

export async function scan(rawUrl: string): Promise<Signals> {
  const url = validateUrl(rawUrl);
  const start = Date.now();
  let res: Response, html: string, bytes: number;
  try {
    ({ res, body: html, bytes } = await fetchCapped(url.toString(), 10_000));
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") {
      throw new ScanError(
        "Your page took over 10 seconds to load. That's the roast.",
        "페이지 로딩에 10초 넘게 걸렸어요. 이게 바로 로스트입니다.",
      );
    }
    throw new ScanError("Couldn't reach that page. Is it live?", "페이지에 접속이 안 돼요. 배포는 된 거 맞죠?");
  }
  const load_ms = Date.now() - start;
  if (res.status >= 400) throw new ScanError(`Your page returned HTTP ${res.status}. Ouch.`, `페이지가 HTTP ${res.status} 에러를 뱉었어요. 아야.`);

  // Pad closing tags so textContent doesn't glue words across elements.
  const doc = new DOMParser().parseFromString(html.replace(/(<\/[a-z0-9]+>|<br\s*\/?>)/gi, "$1 "), "text/html");
  if (!doc) throw new ScanError("Couldn't parse that page.", "페이지를 읽을 수가 없어요.");

  const meta = (sel: string) => clean(doc.querySelector(sel)?.getAttribute("content"), 300);
  const all = (sel: string) => Array.from(doc.querySelectorAll(sel)) as unknown as Element[];

  // CTAs: buttons + button-ish links
  const ctaEls = all("button, a, input[type=submit]").filter((el) => {
    const text = clean(el.textContent || el.getAttribute("value") || el.getAttribute("aria-label"), 60);
    if (!text || text.length > 40) return false;
    const cls = (el.getAttribute("class") || "").toLowerCase();
    const isBtn = el.tagName === "BUTTON" || el.tagName === "INPUT" || /btn|button|cta/.test(cls) || el.getAttribute("role") === "button";
    return CTA_WORDS.test(text) || (isBtn && el.tagName !== "BUTTON");
  });
  const ctas = uniq(ctaEls.map((el) => clean(el.textContent || el.getAttribute("value"), 40)), 12);

  const forms = all("form").map((f) => ({
    inputs: (Array.from(f.querySelectorAll("input, select, textarea")) as unknown as Element[]).filter(
      (i) => !["hidden", "submit", "button"].includes((i.getAttribute("type") || "").toLowerCase()),
    ).length,
  }));

  const images = all("img");
  const navLinks = all("nav a, header a").length;

  // Visible text
  for (const el of all("script, style, noscript, svg, template, iframe")) el.remove();
  let text = (doc.body?.textContent ?? "").replace(/\s+/g, " ").trim();
  let used_renderer = false;
  const thinRaw = text.split(" ").length < 60;
  if (thinRaw) {
    const rendered = await renderWithJina(res.url || url.toString());
    if (rendered && rendered.length > text.length) {
      text = rendered.replace(/\s+/g, " ").trim();
      used_renderer = true;
    }
  }
  const word_count = text ? text.split(" ").length : 0;

  const h1 = uniq(all("h1").map((e) => clean(e.textContent, 160)), 4);
  const h2 = uniq(all("h2").map((e) => clean(e.textContent, 120)), 8);

  // If we had to render, recover headings/CTAs from markdown
  if (used_renderer) {
    const md = text;
    if (!h1.length) {
      const m = md.match(/(?:^|\s)# ([^#\n]{3,140})/);
      if (m) h1.push(m[1].trim().split(/ {2,}| ## /)[0]);
    }
    if (!ctas.length) {
      for (const m of md.matchAll(/\[([^\]]{2,40})\]\(/g)) if (CTA_WORDS.test(m[1])) ctas.push(m[1].trim());
    }
  }

  const social_proof = PROOF_WORDS.filter(([, re]) => re.test(text)).map(([k]) => k);

  return {
    requested_url: url.toString(),
    final_url: res.url || url.toString(),
    status: res.status,
    load_ms,
    bytes,
    title: clean(doc.querySelector("title")?.textContent, 160),
    meta_description: meta('meta[name="description"]') ?? meta('meta[property="og:description"]'),
    og_title: meta('meta[property="og:title"]'),
    og_image: !!meta('meta[property="og:image"]'),
    favicon: !!doc.querySelector('link[rel~="icon"], link[rel="apple-touch-icon"]'),
    viewport: !!doc.querySelector('meta[name="viewport"]'),
    html_lang: doc.documentElement?.getAttribute("lang") ?? null,
    h1,
    h2,
    ctas: uniq(ctas, 12),
    cta_count: ctaEls.length,
    first_cta: ctas[0] ?? null,
    forms,
    social_proof,
    pricing_mentioned: /pricing|\$\s?\d|₩\s?\d|\d+\s?원|per month|\/mo\b|요금/i.test(text),
    nav_links: navLinks,
    images: images.length,
    images_missing_alt: images.filter((i) => !i.getAttribute("alt")).length,
    word_count,
    thin_content: word_count < 60,
    used_renderer,
    text: text.slice(0, 5000),
  };
}
