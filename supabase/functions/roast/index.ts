import { createClient } from "jsr:@supabase/supabase-js@2";
import { scan, ScanError, type Signals, validateUrl } from "./scan.ts";
import { evaluate } from "./evaluate.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json" } });

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

const PUBLIC_COLS =
  "id,url,final_url,product_name,description,lang,score,tier,roast,categories,top_fix,quick_wins,signals,created_at";

// Save every scan (success or failure) before AI grading, so the data survives grading errors.
async function saveScan(
  url: string,
  lang: string,
  description: string | null,
  s: Signals | null,
  error: string | null,
): Promise<string | null> {
  const row: Record<string, unknown> = s
    ? {
      url, lang, description, ok: true,
      final_url: s.final_url, http_status: s.status, load_ms: s.load_ms, bytes: s.bytes,
      title: s.title, meta_description: s.meta_description, og_title: s.og_title, og_image: s.og_image,
      favicon: s.favicon, viewport: s.viewport, html_lang: s.html_lang, h1: s.h1, h2: s.h2,
      ctas: s.ctas, cta_count: s.cta_count, forms: s.forms,
      form_fields: s.forms.reduce((n, f) => n + f.inputs, 0),
      social_proof: s.social_proof, pricing_mentioned: s.pricing_mentioned, nav_links: s.nav_links,
      images: s.images, images_missing_alt: s.images_missing_alt, word_count: s.word_count,
      thin_content: s.thin_content, used_renderer: s.used_renderer, page_text: s.text,
    }
    : { url, lang, description, ok: false, error };
  const { data, error: dbErr } = await db.from("page_scans").insert(row).select("id").single();
  if (dbErr) console.error("saveScan", dbErr);
  return data?.id ?? null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  let body: { url?: string; description?: string; lang?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Bad JSON" }, 400);
  }
  const lang = body.lang === "ko" ? "ko" : "en";
  const description = body.description?.trim().slice(0, 200) || null;

  try {
    const url = validateUrl(body.url ?? "").toString();

    // Cache: same URL + lang in last 10 min
    const since = new Date(Date.now() - 10 * 60_000).toISOString();
    const { data: cached } = await db
      .from("roasts")
      .select(PUBLIC_COLS)
      .eq("url", url)
      .eq("lang", lang)
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (cached) return json({ ...cached, cached: true });

    let signals: Signals;
    try {
      signals = await scan(url);
    } catch (e) {
      if (e instanceof ScanError) await saveScan(url, lang, description, null, e.message);
      throw e;
    }
    const scan_id = await saveScan(url, lang, description, signals, null);
    const ev = await evaluate(signals, description, lang);

    const { text: _text, ...storedSignals } = signals;
    const { data, error } = await db
      .from("roasts")
      .insert({
        url,
        final_url: signals.final_url,
        description,
        lang,
        ...ev,
        signals: storedSignals,
        scan_id,
      })
      .select(PUBLIC_COLS)
      .single();
    if (error) throw error;
    return json(data);
  } catch (e) {
    if (e instanceof ScanError) return json({ error: lang === "ko" ? e.ko : e.message }, 422);
    console.error(e);
    return json({ error: lang === "ko" ? "오븐이 터졌어요. 잠시 후 다시 시도해 주세요." : "The oven exploded. Try again in a sec." }, 500);
  }
});
