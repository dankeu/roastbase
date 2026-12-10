import type { Lang, Roast } from '../lib/supabase'
import { CATEGORY_LABELS } from '../lib/meter'
import { humanize } from '../lib/text'

const ICON: Record<string, string> = { headline: '📣', value_prop: '💎', cta: '👉', social_proof: '🙌', friction: '🧱', polish: '✨' }
const TITLE: Record<Lang, string> = { en: 'Score breakdown', ko: '항목별 점수' }

export function CategoryBars({ categories, lang }: { categories: Roast['categories']; lang: Lang }) {
  return (
    <div className="space-y-2">
      <div className="font-display text-lg font-bold">📊 {TITLE[lang]}</div>
      <div className="divide-y divide-cream/10 rounded-2xl bg-ash">
        {categories.map((c) => {
          const color = c.score >= 8 ? '#ffb800' : c.score >= 5.5 ? '#ff8a1f' : c.score >= 3 ? '#ff4d6d' : '#8b8b8b'
          return (
            <div key={c.key} className="px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="w-40 shrink-0 font-display font-bold">
                  {ICON[c.key]} {CATEGORY_LABELS[c.key]?.[lang] ?? c.name}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-char">
                  <div className="h-full rounded-full animate-grow" style={{ width: `${c.score * 10}%`, background: color }} />
                </div>
                <span className="w-10 text-right font-display font-extrabold" style={{ color }}>
                  {c.score}
                </span>
              </div>
              {c.note && <p className="mt-1 text-sm text-cream/65">{humanize(c.note)}</p>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
