import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import type { Roast } from '../lib/supabase'
import { RoastMeter } from './RoastMeter'
import { CategoryBars } from './CategoryBars'
import { ScanSummary } from './ScanSummary'
import { setDocLang } from '../lib/meter'

const T = {
  en: { fix: '#1 fix — ship it today', wins: 'Quick wins', again: 'Roast another page 🔥', copy: 'Copy link', copied: 'Copied!' },
  ko: { fix: '1순위 처방 — 오늘 바로 고치세요', wins: '바로 써먹는 개선 3가지', again: '다른 페이지도 털기 🔥', copy: '링크 복사', copied: '복사 완료!' },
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

export function RoastResult({ r, onAgain }: { r: Roast; onAgain?: () => void }) {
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
        <a href={r.final_url ?? r.url} target="_blank" rel="noreferrer" className="font-display text-2xl font-bold underline decoration-ember decoration-4 underline-offset-4">
          {host}
        </a>
      </div>

      <RoastMeter score={r.score} lang={lang} />

      <blockquote className="sticker bg-ash p-6 -rotate-1 animate-rise">
        <div className="text-4xl leading-none mb-2">🔥</div>
        <p className="font-display text-xl sm:text-2xl font-bold leading-snug">{r.roast}</p>
      </blockquote>

      <div className="sticker-flame bg-flame text-char p-6 rotate-1 animate-rise">
        <div className="font-display text-sm font-extrabold uppercase tracking-wider">🧯 {t.fix}</div>
        <p className="mt-2 text-lg font-semibold">{r.top_fix}</p>
      </div>

      <CategoryBars categories={r.categories} lang={lang} />

      {r.quick_wins?.length > 0 && (
        <div>
          <div className="font-display font-bold mb-2">⚡ {t.wins}</div>
          <ul className="space-y-2">
            {r.quick_wins.map((w, i) => (
              <li key={i} className="rounded-xl bg-ash px-4 py-3 border-l-4 border-ember">{w}</li>
            ))}
          </ul>
        </div>
      )}

      <ScanSummary r={r} lang={lang} />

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
