import { createClient } from "jsr:@supabase/supabase-js@2";
import { scan, ScanError, validateUrl } from "./scan.ts";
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
  "id,url,final_url,description,lang,score,tier,roast,categories,top_fix,quick_wins,signals,created_at";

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

    const signals = await scan(url);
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
