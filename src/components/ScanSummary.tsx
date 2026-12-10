import type { Lang, Roast } from '../lib/supabase'
import { PROOF_LABELS } from '../lib/meter'

const T = {
  en: { title: 'What we saw 👀', page: 'Page title', h1: 'Headline (h1)', ctas: 'Buttons / CTAs', form: 'Form fields', proof: 'Social proof', price: 'Pricing', og: 'Link preview image', mobile: 'Mobile viewport', speed: 'First byte load', words: 'Words', none: 'none 😬', thin: 'Mostly JavaScript — crawlers see almost nothing.' },
  ko: { title: '우리가 본 것 👀', page: '페이지 제목', h1: '메인 헤드라인 (h1)', ctas: '버튼 / CTA', form: '폼 입력칸 수', proof: '신뢰 요소', price: '가격 안내', og: '링크 공유 썸네일', mobile: '모바일 최적화', speed: '로딩 속도', words: '텍스트 분량', none: '없음 😬', thin: '거의 자바스크립트뿐이라 검색엔진·카톡 미리보기엔 빈 페이지로 보여요.' },
}

export function ScanSummary({ r, lang }: { r: Roast; lang: Lang }) {
  const raw = (r.signals ?? {}) as Partial<Roast['signals']>
  if (!raw.title && raw.word_count === undefined) return null
  const s = { ...raw, h1: raw.h1 ?? [], ctas: raw.ctas ?? [], forms: raw.forms ?? [], social_proof: raw.social_proof ?? [], load_ms: raw.load_ms ?? 0, word_count: raw.word_count ?? 0 } as Roast['signals']
  const t = T[lang]
  const yes = (b: boolean) => (b ? '✅' : '❌')
  const fields = s.forms.reduce((n, f) => n + f.inputs, 0)
  const rows: [string, string][] = [
    [t.page, s.title ?? t.none],
    [t.h1, s.h1[0] ?? t.none],
    [t.ctas, s.ctas.length ? s.ctas.slice(0, 4).map((c) => `“${c}”`).join(' · ') : t.none],
    [t.proof, s.social_proof.length ? s.social_proof.map((p) => PROOF_LABELS[p]?.[lang] ?? p).join(', ') : t.none],
    [t.form, s.forms.length ? String(fields) : '—'],
    [t.price, yes(s.pricing_mentioned)],
    [t.og, yes(s.og_image)],
    [t.mobile, yes(s.viewport)],
    [t.speed, `${(s.load_ms / 1000).toFixed(1)}s`],
    [t.words, lang === 'ko' ? `${s.word_count}단어` : String(s.word_count)],
  ]
  return (
    <div className="rounded-2xl border-[3px] border-dashed border-cream/30 p-4">
      <div className="font-display font-bold mb-2">{t.title}</div>
      {s.thin_content && <div className="mb-2 rounded-lg bg-meat/20 px-3 py-2 text-sm">🫥 {t.thin}</div>}
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-cream/55">{k}</dt>
            <dd className="truncate">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
