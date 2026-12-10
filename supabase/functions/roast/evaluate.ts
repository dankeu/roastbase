import type { Signals } from "./scan.ts";
import { humanize } from "./text.ts";

export const CATEGORIES = [
  { key: "headline", name: "Headline clarity", weight: 0.22 },
  { key: "value_prop", name: "Value prop", weight: 0.2 },
  { key: "cta", name: "Call to action", weight: 0.2 },
  { key: "social_proof", name: "Social proof", weight: 0.14 },
  { key: "friction", name: "Friction", weight: 0.12 },
  { key: "polish", name: "Polish", weight: 0.12 },
] as const;

export type Evaluation = {
  product_name: string | null;
  score: number;
  tier: string;
  roast: string;
  categories: { key: string; name: string; score: number; note: string }[];
  top_fix: string;
  quick_wins: string[];
};

export function tierFor(score: number) {
  if (score >= 80) return "chefs_kiss";
  if (score >= 55) return "medium";
  if (score >= 30) return "raw";
  return "burnt";
}

const MODEL = Deno.env.get("OPENAI_MODEL") ?? "gpt-5-mini";

const SYSTEM = `You are Roastbase: a savage-but-friendly growth marketer and conversion copywriter who roasts landing pages.
You get structured signals scraped from a real landing page plus its visible text. Judge it like a visitor deciding in 5 seconds whether to sign up.

Rules:
- Be funny, specific, and grounded in the actual page: quote their real headline/CTA text when you mock it. Never invent facts not in the signals.
- Roast the page, never the person. No slurs, nothing about appearance, identity, or protected traits.
- Score each category 0-10 honestly. Great pages (clear headline, sharp value prop, obvious CTA, proof) should score 8+. Don't grade on a curve: empty or confusing pages get 0-3.
- If thin_content is true, the page is mostly JavaScript or empty for crawlers: mock that (SEO + link previews suffer) but use the founder's description to judge intent.
- Keep it SIMPLE to read. Plain everyday words a busy founder gets instantly. No marketing jargon, no filler, no long lists inside sentences.
- roast: 2 short punchy sentences, 35 words max total.
- top_fix: ONE change they can ship today, one sentence, 25 words max. If you suggest copy, keep the example short.
- quick_wins: exactly 3, each one short action starting with a verb, 12 words max.
- Category notes: one short sentence each, 12 words max, specific to this page.
- Never mention internal field names from the signals (thin_content, cta_count, og_image, etc.). Say it in plain words ("the page is almost empty").
- Write like a human, not an AI. NEVER use em dashes (—) or en dashes (–). Use commas, periods, colons, or parentheses instead.`;

// Korean output must read like it was written by a Korean growth marketer, not translated.
const KO_STYLE = `Language for ALL output text: Korean (한국어). Write natively, as a sharp Korean growth marketer roasting a friend's startup at a Seoul hackathon. Never sound translated.
- Roast: 친근한 반말, 짧고 맵게. Korean internet-style punchlines are welcome (예: "~인 줄", "이건 좀...", "솔직히 말해서", "ㅋㅋ" at most once). No forced English puns.
- top_fix, quick_wins, category notes: 존댓말(~하세요/~해보세요), concrete and actionable. If you suggest copy, write it in natural Korean marketing copy, not translated English.
- Use terms Korean marketers actually use: 전환율, 이탈, 첫 화면, 헤드라인, CTA 버튼, 가입 폼, 신뢰 요소(후기·고객사 로고), 가치 제안, 랜딩.
- Korean context when relevant: KakaoTalk link preview (og:image), Naver search, mobile-first users, 카카오/네이버 간편 로그인 reducing signup friction, Korean users expecting 가격·환불 정보 upfront.
- Keep quoted headline/CTA text from the page in its original language inside quotes (“...”).
- 짧고 쉽게: roast 2문장, top_fix 1문장, quick_wins 각 한 줄(20자 내외), notes 각 한 줄. 어려운 용어나 긴 나열 금지.`;

// OpenAI Structured Outputs (strict): every object needs additionalProperties:false and all keys required.
const SCHEMA = {
  name: "roast",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      product_name: {
        type: "string",
        description:
          "The product's brand name as shown on the page (e.g. 'Linear'), no tagline, max 40 chars. If the founder's one-liner starts with 'Name: ...', use that Name.",
      },
      roast: { type: "string", description: "Max 3 punchy sentences." },
      categories: {
        type: "object",
        additionalProperties: false,
        properties: Object.fromEntries(
          CATEGORIES.map((c) => [
            c.key,
            {
              type: "object",
              additionalProperties: false,
              properties: { score: { type: "integer", description: "0-10" }, note: { type: "string" } },
              required: ["score", "note"],
            },
          ]),
        ),
        required: CATEGORIES.map((c) => c.key),
      },
      top_fix: { type: "string" },
      quick_wins: { type: "array", items: { type: "string" }, description: "Exactly 3 items." },
    },
    required: ["product_name", "roast", "categories", "top_fix", "quick_wins"],
  },
};

export async function evaluate(signals: Signals, description: string | null, lang: "en" | "ko"): Promise<Evaluation> {
  const key = Deno.env.get("OPENAI_API_KEY");
  if (!key) throw new Error("OPENAI_API_KEY not set");

  const { text, ...rest } = signals;
  const user = `${lang === "ko" ? KO_STYLE : "Language for ALL output text: English."}

Founder's one-liner: ${description ? JSON.stringify(description) : "(none)"}

Scraped signals:
${JSON.stringify(rest, null, 1)}

Visible text (truncated):
"""
${text.slice(0, 4500)}
"""

Roast it. Respond with the JSON object only.`;

  let lastErr: unknown;
  let useEffort = true; // some models reject reasoning_effort; drop it on a 400 that mentions it
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            { role: "system", content: SYSTEM },
            { role: "user", content: user },
          ],
          response_format: { type: "json_schema", json_schema: SCHEMA },
          max_completion_tokens: 4000,
          ...(useEffort ? { reasoning_effort: "low" } : {}),
        }),
      });
      if (!res.ok) {
        const body = await res.text();
        if (res.status === 400 && body.includes("reasoning_effort")) useEffort = false;
        throw new Error(`OpenAI ${res.status}: ${body.slice(0, 300)}`);
      }
      const data = await res.json();
      const content = data.choices?.[0]?.message?.content;
      if (!content) throw new Error(`Empty OpenAI response (${data.choices?.[0]?.finish_reason})`);
      return normalize(JSON.parse(content));
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}

function normalize(input: any): Evaluation {
  const categories = CATEGORIES.map((c) => {
    const raw = input?.categories?.[c.key] ?? {};
    const s = Math.max(0, Math.min(10, Math.round(Number(raw.score) || 0)));
    return { key: c.key, name: c.name, score: s, note: humanize(String(raw.note ?? "")).slice(0, 300) };
  });
  const score = Math.round(
    categories.reduce((sum, c, i) => sum + c.score * CATEGORIES[i].weight, 0) * 10,
  );
  const roast = humanize(String(input?.roast ?? "")).trim();
  if (!roast) throw new Error("Empty roast");
  const product_name = humanize(String(input?.product_name ?? "")).replace(/\s+/g, " ").trim().slice(0, 40) || null;
  return {
    product_name,
    score,
    tier: tierFor(score),
    roast: roast.slice(0, 600),
    categories,
    top_fix: humanize(String(input?.top_fix ?? "")).slice(0, 500),
    quick_wins: (Array.isArray(input?.quick_wins) ? input.quick_wins : []).slice(0, 3).map((s: unknown) => humanize(String(s)).slice(0, 200)),
  };
}
