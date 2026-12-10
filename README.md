# Roastbase 🔥

> **Paste your landing page. Get roasted.**

Roastbase is a playful way to get marketing advice and funnel optimization. Paste a landing page URL, an AI growth marketer scans the real page, grades it on the **Roast Meter**, and tells you exactly what to fix: brutally, lovingly.

Built for a Supabase hackathon (Seoul). Every voter has a project URL and is curious what an AI thinks of it.

**This README is the single source of truth for Roastbase.** Product copy, pricing, tiers, funnel, stack, and infra live here. If code or copy disagrees with this file, fix one of them so they match. Update this file in the same change whenever any of these change.

---

## Links

| What | Where |
|---|---|
| Live site | https://roastbase.app (fallback: https://roastbase.vercel.app) |
| Domain | Registered at Cloudflare (nameservers stay on Cloudflare). DNS: `A @ 76.76.21.21`, `CNAME www cname.vercel-dns.com`, both proxy off (DNS only). HTTPS cert issued by Vercel. |
| Vercel project | `roastbase` (team `daniels-projects-e71b1aaf`) |
| GitHub | https://github.com/dankeu/roastbase |
| Supabase project | https://xaukeczldwpjjnaphynw.supabase.co (ref `xaukeczldwpjjnaphynw`) |

## Brand

- **Name:** Roastbase (logo: `roast` + `base` in ember orange + 🔥)
- **Tagline:** Paste your landing page. Get roasted.
- **Subline:** Let AI look at your page, roast it, and tell you exactly what to fix.
- **Korean subline:** AI가 페이지를 훑어보고 탈탈 털어드려요. 뭘 고쳐야 할지까지 콕 집어서.
- **Headline layout:** always exactly two lines. Line 1 is the first half of the tagline, line 2 is "Get roasted." on the orange sticker. Neither line may wrap, on any screen size.
- **Wall of Shame name:** Wall of Shame 🪦 / 불명예의 전당 🪦
- **Korean tagline:** 랜딩 페이지 붙여넣고, 탈탈 털려보세요.
- **Positioning:** a fun way to get marketing advice and funnel optimization.
- **Voice:** savage but friendly. Roast the page, never the person. Funny, specific, grounded in the actual page.
- **Languages:** English and Korean (한국어). Toggle in the header on every page, remembered across visits (defaults to the browser language). Everything is localized: UI copy, tiers, category names, scan summary, error messages, and the roast itself.
- **Korean voice:** native, never translated. Roast in friendly 반말, short and spicy; fixes and notes in 존댓말 (~하세요). Use the words Korean marketers use (전환율, 이탈, 첫 화면, CTA 버튼, 가입 폼, 신뢰 요소, 가치 제안) and Korean context (KakaoTalk link previews, Naver, mobile-first, Kakao/Naver login, upfront 가격·환불 info). Korean text uses `word-break: keep-all`. Prompt: `KO_STYLE` in `supabase/functions/roast/evaluate.ts`.
- **Look:** playful. Near-black background, ember orange `#ff5a1f`, flame yellow `#ffb800`, cream `#fff4e0`, meat pink `#ff4d6d`. Fonts: Bricolage Grotesque (display) + Pretendard (Korean/body). Tilted sticker cards, thick borders, hard drop shadows, wobble/stamp animations, emoji confetti.

## Roast Meter

Score is 0–100, Rotten-Tomatoes style. Source of truth in code: `src/lib/meter.ts` (UI) and `tierFor` in `supabase/functions/roast/evaluate.ts` (server).

| Score | Tier key | Label (EN / KO) | Emoji |
|---|---|---|---|
| 80–100 | `chefs_kiss` | Chef's Kiss / 셰프 인정 | 👨‍🍳 |
| 55–79 | `medium` | Medium / 미디엄 | 🍖 |
| 30–54 | `raw` | Raw / 덜 익음 | 🥩 |
| 0–29 | `burnt` | Burnt to a crisp / 숯검댕이 | 💀 |

### Grading rubric

The AI scores 6 categories 0–10. The server computes the overall score from fixed weights (the model never picks the total), so the meter always matches the bars.

| Category (EN / KO) | Key | Weight |
|---|---|---|
| Headline clarity / 헤드라인 명확성 | `headline` | 22% |
| Value prop / 가치 제안 | `value_prop` | 20% |
| Call to action / CTA (행동 유도) | `cta` | 20% |
| Social proof / 신뢰 요소 | `social_proof` | 14% |
| Friction / 이탈 장벽 | `friction` | 12% |
| Polish / 완성도 | `polish` | 12% |

Each roast returns: the **product name** (`product_name`, extracted by the AI from the page; for hackathon entries it comes from the Builder Day listing), the roast (2 short sentences, about 35 words), 6 category scores with a short note (about 12 words), a **#1 fix** (one sentence) to ship today, and **3 quick wins** (one short line each).

**Writing rules for results:** simple, plain words a busy founder gets instantly; no jargon or filler. **No em dashes or en dashes** anywhere in results, so it reads human. Enforced twice: in the prompt and by `humanize()` (`src/lib/text.ts`, copied to `supabase/functions/roast/text.ts`), which also cleans older stored roasts on display.

**Result layout (top to bottom):** product name (with the site's domain as a small link), Roast Meter, roast, #1 fix, quick wins, score breakdown (compact rows), "What we scanned 👀" (collapsed), wall link.

## Funnel

**Today's MVP (live):**
1. Home: paste URL, optional one-liner, EN/한국어 toggle, "Roast my page 🔥".
2. Scan + grade: loading lines mirror the real scan steps.
3. Result shown immediately at `/r/:id`: Roast Meter, roast, #1 fix, category bars, quick wins, "What we saw 👀" scan summary, copy link.
4. **Every roast goes on the Wall of Shame 🪦 automatically** (`roasts.is_public` defaults to `true`). The home page warns: "Heads up: every roast goes on the public Wall of Shame 🪦". The result page links to the wall.
5. **Wall of Shame** at `/wall` and on the **home page** below the form (first 8 cards, then "See all N roasts on the wall →"). Every roast, live: new roasts slide in and deleted ones disappear for everyone via Supabase Realtime. Tabs: Latest / Most burnt / Chef's Kiss. Cards show the **product name** (domain and time underneath), score stamp, roast, tier.

**Current focus:** roast analysis + Wall of Shame.

**Later (ideas, not being built now):**
1. **Paywall / deep roast:** "Want a deep roast? Pay now and get a full scale analysis of how you can improve your product." Price was discussed at $19.99 (Stripe Payment Link with `client_reference_id=<roast id>`, manual fulfillment). Idea only.
2. **Signup gate:** results hidden until the user signs up (Supabase Auth). Roast claimed via a `claim_roast` RPC; RLS becomes owner-only.
3. **Share card:** 1200×630 PNG of the roast for screenshots.
4. **Vote line** under each roast: "Laughed? Vote for Roastbase 🗳️".

## How it works

```
Browser (Vite + React, Vercel)
  └─ POST /functions/v1/roast {url, description?, lang}
       Supabase Edge Function `roast`
         1. scan.ts      fetch page → structured signals
         2. save scan    insert into `page_scans` (always, even if grading fails; failed scans saved with ok=false + error)
         3. evaluate.ts  OpenAI → 6 category scores, roast, fix, quick wins
         4. insert into `roasts` with `scan_id` (service role) → return row
  └─ GET roast by id (supabase-js, RLS read) for /r/:id
```

**Scanner** (`supabase/functions/roast/scan.ts`): validates public http(s) URLs only (blocks localhost/private IPs); fetches with a browser UA, 10s timeout, 500 KB cap; extracts title, meta description, OG tags, favicon, viewport, `lang`, h1/h2, CTA buttons, form field counts, social-proof hints, pricing mention, nav links, image alt coverage, word count, load time, and visible text. Pages with under 60 words are flagged `thin_content` (JS-only SPA). If `JINA_API_KEY` is set, thin pages are re-rendered through `r.jina.ai`; otherwise the founder's one-liner fills the gap.

**Evaluator** (`supabase/functions/roast/evaluate.ts`): OpenAI Chat Completions with strict JSON-schema structured output. Model from `OPENAI_MODEL` (default `gpt-5-mini`). Retries up to 3 times.

**Cache:** the same URL + language within 10 minutes returns the stored roast (fast demos, fewer tokens).

## Stack

- Frontend: Vite + React + TypeScript + Tailwind v4, react-router. Hosted on Vercel. `vercel.json`: SPA rewrite for everything except `/assets/`, HTML `no-cache`, assets immutable (stale tabs get a 404 for old scripts instead of HTML).
- URL input strips a pasted `http(s)://` since the field already shows `https://`.
- Backend: Supabase: Postgres + RLS, Edge Functions (Deno), Realtime (enabled on `roasts`), Auth (planned).
- AI: OpenAI API.

## Data model

`public.roasts` (`supabase/migrations/20261210000000_roasts.sql`):
`id, url, final_url, product_name, description, lang ('en'|'ko'), score (0–100), tier, roast, categories jsonb, top_fix, quick_wins jsonb, signals jsonb, user_id, is_public, created_at`.

`public.page_scans` (`supabase/migrations/20261210010000_page_scans.sql`): one row per submitted URL, saved right after scanning and before AI grading. Columns: `url, final_url, lang, description, ok, error, http_status, load_ms, bytes, title, meta_description, og_title, og_image, favicon, viewport, html_lang, h1[], h2[], ctas[], cta_count, forms, form_fields, social_proof[], pricing_mentioned, nav_links, images, images_missing_alt, word_count, thin_content, used_renderer, page_text, created_at`. RLS on with no policies: private, only the edge function (service role) reads/writes. `roasts.scan_id` links a roast to its scan. Cached roasts (same URL + language within 10 minutes) don't create a new scan.

`roasts` RLS: read open to anon for the MVP; no insert/update policies (writes only via the edge function's service role). New roasts are public by default (`is_public` default `true`, `supabase/migrations/20261210030000_auto_wall.sql`). The `publish_roast(roast_id)` RPC still exists but the UI no longer needs it. `replica identity full` so Realtime UPDATE events carry the whole row (`supabase/migrations/20261210020000_wall_of_shame.sql`). `user_id` and `is_public` exist already for the signup gate and Wall of Shame.

## Config and secrets

Never commit secrets. `.env*` files are gitignored.

| Name | Where | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL` | `.env.local` + Vercel env | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | `.env.local` + Vercel env | Public anon key |
| `OPENAI_API_KEY` | Supabase secret | Grading |
| `OPENAI_MODEL` | Supabase secret (optional) | Override model, default `gpt-5-mini` |
| `JINA_API_KEY` | Supabase secret (optional) | Render JS-only pages |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | auto-injected in Edge Functions | DB writes |

## Develop

```bash
npm install
cp .env.local.example .env.local   # fill in the anon key
npm run dev
```

Edge function locally:

```bash
supabase functions serve roast --env-file supabase/functions/.env
```

## Deploy

```bash
supabase link --project-ref xaukeczldwpjjnaphynw
supabase db push
supabase secrets set OPENAI_API_KEY=... 
supabase functions deploy roast --no-verify-jwt
vercel --prod
```

## Repo map

```
src/
  App.tsx                 layout + routes (/ and /r/:id)
  pages/Home.tsx          form, EN/KO toggle, loading lines, inline result
  pages/RoastPage.tsx     /r/:id permalink
  pages/Wall.tsx          /wall page + `WallOfShame` section (also rendered on Home with `home`)
  components/LangToggle.tsx  EN/한국어 toggle in the header
  lib/lang.ts             shared language state (localStorage `roastbase.lang`, defaults to browser language)
  components/RoastMeter.tsx, CategoryBars.tsx, ScanSummary.tsx, RoastResult.tsx
  lib/supabase.ts         client, types, roastUrl(), getRoast()
  lib/meter.ts            tiers (labels, emoji, colors)
supabase/
  migrations/             schema
  functions/roast/        index.ts (handler), scan.ts, evaluate.ts
```
