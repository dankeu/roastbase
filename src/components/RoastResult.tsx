import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import type { Roast } from '../lib/supabase'
import { humanize } from '../lib/text'
import { RoastMeter } from './RoastMeter'
import { CategoryBars } from './CategoryBars'
import { ScanSummary } from './ScanSummary'
import { setDocLang } from '../lib/meter'

const T = {
  en: { post: 'Post to the Wall of Shame 🪦', posting: 'Posting…', posted: "You're on the Wall of Shame 🪦 See it →", postFail: 'Could not post. Try again?', postNote: 'Every roast is public on the wall.', fix: '#1 fix: ship it today', wins: 'Quick wins', details: 'What we scanned 👀', again: 'Roast another page 🔥', copy: 'Copy link', copied: 'Copied!' },
  ko: { post: '불명예의 전당에 올리기 🪦', posting: '올리는 중…', posted: '불명예의 전당에 올라갔어요 🪦 보러 가기 →', postFail: '올리기 실패. 다시 시도해 볼까요?', postNote: '모든 로스트는 전당에 공개돼요.', fix: '1순위 처방: 오늘 바로 고치세요', wins: '바로 할 수 있는 3가지', details: '스캔한 내용 보기 👀', again: '다른 페이지도 털기 🔥', copy: '링크 복사', copied: '복사 완료!' },
}

function burst(emoji: string) {
  for (let i = 0; i < 28; i++) {
    const el = document.createElement('div')
    el.className = 'ember'
    el.textContent = emoji
    el.style.left = `${Math.random() * 100}vw`
    el.style.fontSize = `${18 + Math.random() * 28}px`
    el.style.animationDuration = `${2 + Math.random() * 2.5}s`
    el.style.animationDelay = `${Math.random() * 0.8}s`
    document.body.appendChild(el)
    setTimeout(() => el.remove(), 6000)
  }
}

export function RoastResult({ r, onAgain }: { r: Roast & { is_public?: boolean }; onAgain?: () => void }) {
  const lang = r.lang
  const t = T[lang]
  const host = (() => { try { return new URL(r.final_url ?? r.url).hostname.replace(/^www\./, '') } catch { return r.url } })()

  useEffect(() => setDocLang(lang), [lang])

  useEffect(() => {
    if (r.score < 30) burst('🔥')
    else if (r.score >= 80) burst('👨‍🍳')
  }, [r.id, r.score])

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="font-display text-3xl font-extrabold">{r.product_name || host}</h1>
        {r.product_name && (
          <a href={r.final_url ?? r.url} target="_blank" rel="noreferrer" className="text-sm text-cream/60 underline decoration-ember underline-offset-4">
            {host}
          </a>
        )}
      </div>

      <RoastMeter score={r.score} lang={lang} />

      <blockquote className="sticker bg-ash p-6 -rotate-1 animate-rise">
        <div className="text-4xl leading-none mb-2">🔥</div>
        <p className="font-display text-xl sm:text-2xl font-bold leading-snug">{humanize(r.roast)}</p>
      </blockquote>

      <div className="sticker-flame bg-flame text-char p-6 rotate-1 animate-rise">
        <div className="font-display text-sm font-extrabold uppercase tracking-wider">🧯 {t.fix}</div>
        <p className="mt-2 text-lg font-semibold">{humanize(r.top_fix)}</p>
      </div>

      {r.quick_wins?.length > 0 && (
        <div className="space-y-2">
          <div className="font-display text-lg font-bold">⚡ {t.wins}</div>
          <ol className="space-y-2">
            {r.quick_wins.map((w, i) => (
              <li key={i} className="flex gap-3 rounded-xl bg-ash px-4 py-3 text-lg">
                <span className="font-display font-extrabold text-flame">{i + 1}</span>
                <span>{humanize(w)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {r.categories?.length > 0 && <CategoryBars categories={r.categories} lang={lang} />}

      <details className="group rounded-2xl border-[3px] border-dashed border-cream/20 px-4 py-3">
        <summary className="cursor-pointer select-none font-display font-bold text-cream/70 group-open:mb-3">{t.details}</summary>
        <ScanSummary r={r} lang={lang} />
      </details>

      <div className="sticker bg-ash p-5 text-center space-y-2 -rotate-[0.6deg]">
        <Link to="/wall" className="btn-chunky inline-block rounded-full bg-meat px-6 py-3 font-display text-lg font-extrabold text-char">{t.posted}</Link>
        <p className="text-xs text-cream/50">{t.postNote}</p>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {onAgain ? (
          <button onClick={onAgain} className="btn-chunky rounded-full bg-ember px-6 py-3 font-display font-extrabold text-char">{t.again}</button>
        ) : (
          <Link to="/" className="btn-chunky rounded-full bg-ember px-6 py-3 font-display font-extrabold text-char">{t.again}</Link>
        )}
        <button
          onClick={(e) => {
            navigator.clipboard.writeText(`${location.origin}/r/${r.id}`)
            ;(e.target as HTMLButtonElement).textContent = t.copied
          }}
          className="btn-chunky rounded-full bg-cream px-6 py-3 font-display font-extrabold text-char"
        >
          🔗 {t.copy}
        </button>
      </div>
    </div>
  )
}
