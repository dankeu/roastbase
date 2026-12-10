import type { Lang, Roast } from '../lib/supabase'
import { CATEGORY_LABELS } from '../lib/meter'

const ICON: Record<string, string> = { headline: '📣', value_prop: '💎', cta: '👉', social_proof: '🙌', friction: '🧱', polish: '✨' }

export function CategoryBars({ categories, lang }: { categories: Roast['categories']; lang: Lang }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {categories.map((c, i) => {
        const color = c.score >= 8 ? '#ffb800' : c.score >= 5.5 ? '#ff8a1f' : c.score >= 3 ? '#ff4d6d' : '#8b8b8b'
        return (
          <div key={c.key} className="rounded-2xl border-[3px] border-cream/20 bg-ash p-4 animate-rise" style={{ animationDelay: `${0.1 * i}s` }}>
            <div className="flex items-center justify-between font-display font-bold">
              <span>{ICON[c.key]} {CATEGORY_LABELS[c.key]?.[lang] ?? c.name}</span>
              <span style={{ color }}>{c.score}/10</span>
            </div>
            <div className="mt-2 h-2.5 rounded-full bg-char overflow-hidden">
              <div className="h-full rounded-full animate-grow" style={{ width: `${c.score * 10}%`, background: color }} />
            </div>
            <p className="mt-2 text-sm text-cream/75">{c.note}</p>
          </div>
        )
      })}
    </div>
  )
}
