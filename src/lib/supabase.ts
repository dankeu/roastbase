import { createClient } from '@supabase/supabase-js'

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? 'https://xaukeczldwpjjnaphynw.supabase.co'
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

export type Lang = 'en' | 'ko'

export type Roast = {
  id: string
  url: string
  final_url: string | null
  product_name: string | null
  description: string | null
  lang: Lang
  score: number
  tier: string
  roast: string
  categories: { key: string; name: string; score: number; note: string }[]
  top_fix: string
  quick_wins: string[]
  signals: {
    title: string | null
    meta_description: string | null
    h1: string[]
    ctas: string[]
    cta_count: number
    forms: { inputs: number }[]
    social_proof: string[]
    pricing_mentioned: boolean
    og_image: boolean
    viewport: boolean
    load_ms: number
    word_count: number
    thin_content: boolean
    images: number
    images_missing_alt: number
    nav_links: number
  }
  created_at: string
  is_public?: boolean
}

export async function roastUrl(url: string, description: string, lang: Lang): Promise<Roast> {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/roast`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
      authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify({ url, description, lang }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? (lang === 'ko' ? '뭔가 타버렸어요. 다시 시도해 주세요.' : 'Something burned. Try again.'))
  return data as Roast
}

export async function getRoast(id: string): Promise<Roast | null> {
  const { data } = await supabase.from('roasts').select('*').eq('id', id).maybeSingle()
  return data as Roast | null
}

export type WallSort = 'latest' | 'burnt' | 'best'

export type WallRoast = Pick<Roast, 'id' | 'url' | 'final_url' | 'product_name' | 'lang' | 'score' | 'tier' | 'roast' | 'created_at'>

export const WALL_COLS = 'id,url,final_url,product_name,lang,score,tier,roast,created_at'

export async function fetchWall(sort: WallSort): Promise<WallRoast[]> {
  let q = supabase.from('roasts').select(WALL_COLS).eq('is_public', true)
  q =
    sort === 'latest'
      ? q.order('created_at', { ascending: false })
      : q.order('score', { ascending: sort === 'burnt' }).order('created_at', { ascending: false })
  const { data } = await q.limit(60)
  return (data ?? []) as WallRoast[]
}

export async function publishRoast(id: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('publish_roast', { roast_id: id })
  return !error && data === true
}

export function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}
