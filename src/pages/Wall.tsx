import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchWall, hostOf, supabase, type WallRoast, type WallSort } from '../lib/supabase'
import { tierFor } from '../lib/meter'
import { useLang } from '../lib/lang'
import { humanize } from '../lib/text'

const T = {
  en: {
    title: 'Wall of Shame',
    sub: 'Every landing page that dared to get roasted. Updates live.',
    tabs: { latest: 'Latest 🔥', burnt: 'Most burnt 💀', best: "Chef's Kiss 👨‍🍳" },
    empty: 'Nobody has posted yet. Be the first brave soul.',
    cta: 'Roast my page 🔥',
    count: (n: number) => `${n} ${n === 1 ? 'roast' : 'roasts'} on the wall`,
    avg: 'average score',
    live: 'LIVE',
    all: (n: number) => `See all ${n} roasts on the wall →`,
    ago: (m: number) => (m < 1 ? 'just now' : m < 60 ? `${m}m ago` : `${Math.floor(m / 60)}h ago`),
  },
  ko: {
    title: "불명예의 전당",
    sub: '용감하게 털린 랜딩 페이지들. 실시간으로 올라와요.',
    tabs: { latest: '최신순 🔥', burnt: '제일 탄 순 💀', best: '셰프 인정 👨‍🍳' },
    empty: '아직 아무도 안 올렸어요. 첫 번째 용사가 되어보세요.',
    cta: '내 페이지 털어주세요 🔥',
    count: (n: number) => `로스트 ${n}개`,
    avg: '평균 점수',
    live: 'LIVE',
    all: (n: number) => `로스트 ${n}개 전부 보기 →`,
    ago: (m: number) => (m < 1 ? '방금' : m < 60 ? `${m}분 전` : `${Math.floor(m / 60)}시간 전`),
  },
}

function sortRows(rows: WallRoast[], sort: WallSort) {
  const copy = [...rows]
  if (sort === 'latest') copy.sort((a, b) => b.created_at.localeCompare(a.created_at))
  else copy.sort((a, b) => (sort === 'burnt' ? a.score - b.score : b.score - a.score))
  return copy
}

export default function Wall() {
  return <WallOfShame />
}

const HOME_LIMIT = 8

export function WallOfShame({ home = false }: { home?: boolean }) {
  const [lang] = useLang()
  const t = T[lang]
  const [sort, setSort] = useState<WallSort>('latest')
  const [rows, setRows] = useState<WallRoast[] | null>(null)
  const [fresh, setFresh] = useState<Set<string>>(new Set())
  const [now, setNow] = useState(Date.now())
  const sortRef = useRef(sort)
  sortRef.current = sort

  useEffect(() => {
    let alive = true
    fetchWall(sort).then((r) => alive && setRows(r))
    return () => {
      alive = false
    }
  }, [sort])

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000)
    const channel = supabase
      .channel('wall-of-shame')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'roasts' },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            const gone = (payload.old as { id?: string })?.id
            if (gone) setRows((prev) => (prev ?? []).filter((x) => x.id !== gone))
            return
          }
          const r = payload.new as WallRoast & { is_public: boolean }
          if (!r?.id || !r.is_public || r.score == null) return
          setRows((prev) => {
            const rest = (prev ?? []).filter((x) => x.id !== r.id)
            return sortRows([r, ...rest], sortRef.current)
          })
          setFresh((f) => new Set(f).add(r.id))
        },
      )
      .subscribe()
    return () => {
      clearInterval(id)
      supabase.removeChannel(channel)
    }
  }, [])


  const avg = rows?.length ? Math.round(rows.reduce((n, r) => n + r.score, 0) / rows.length) : null

  return (
    <div className="space-y-8">
      <div className="text-center space-y-3">
        <div className={`${home ? 'text-5xl' : 'text-6xl'} animate-wobble inline-block`}>🪦</div>
        {home ? (
          <h2 className="font-display text-[clamp(1.8rem,7vw,3rem)] font-extrabold leading-none tracking-tight">{t.title}</h2>
        ) : (
          <h1 className="font-display text-[clamp(2rem,8vw,3.5rem)] font-extrabold leading-none tracking-tight">{t.title}</h1>
        )}
        <p className="text-cream/70">{t.sub}</p>
        <div className="flex items-center justify-center gap-3 text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-meat/20 px-3 py-1 font-bold text-meat">
            <span className="h-2 w-2 rounded-full bg-meat animate-pulse" /> {t.live}
          </span>
          {rows && (
            <span className="text-cream/60">
              {t.count(rows.length)}
              {avg !== null && ` · ${t.avg} ${avg}%`}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {(Object.keys(t.tabs) as WallSort[]).map((k) => (
          <button
            key={k}
            onClick={() => setSort(k)}
            className={`rounded-full border-[3px] px-4 py-1.5 font-display font-bold transition ${
              sort === k ? 'border-char bg-flame text-char shadow-[3px_3px_0_#15110e]' : 'border-cream/30 text-cream/70'
            }`}
          >
            {t.tabs[k]}
          </button>
        ))}
      </div>

      {rows === null ? (
        <div className="py-20 text-center text-6xl animate-wobble">🍳</div>
      ) : rows.length === 0 ? (
        <div className="py-16 text-center space-y-4">
          <p className="text-cream/70">{t.empty}</p>
          <Link to="/" className="btn-chunky inline-block rounded-full bg-ember px-6 py-3 font-display font-extrabold text-char">{t.cta}</Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {(home ? rows.slice(0, HOME_LIMIT) : rows).map((r, i) => {
            const tier = tierFor(r.score)
            const mins = Math.floor((now - new Date(r.created_at).getTime()) / 60_000)
            return (
              <Link
                key={r.id}
                to={`/r/${r.id}`}
                className={`group block rounded-2xl border-[3px] border-cream bg-ash p-5 shadow-[5px_5px_0_#ff5a1f] transition hover:-translate-y-1 hover:shadow-[7px_7px_0_#ff5a1f] ${
                  fresh.has(r.id) ? 'animate-pop' : 'animate-rise'
                }`}
                style={{ rotate: `${i % 2 ? 0.8 : -0.8}deg`, animationDelay: fresh.has(r.id) ? '0s' : `${Math.min(i, 10) * 0.04}s` }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate font-display text-lg font-extrabold">{r.product_name || hostOf(r.final_url ?? r.url)}</div>
                    <div className="truncate text-xs text-cream/50">
                      {r.product_name ? `${hostOf(r.final_url ?? r.url)} · ` : ''}
                      {t.ago(mins)}
                    </div>
                  </div>
                  <div className="shrink-0 rounded-xl border-[3px] border-current px-2 py-1 text-center leading-none" style={{ color: tier.color }}>
                    <div className="text-2xl">{tier.emoji}</div>
                    <div className="font-display font-extrabold">{r.score}%</div>
                  </div>
                </div>
                <p className="mt-3 line-clamp-4 text-cream/85">“{humanize(r.roast)}”</p>
                <div className="mt-3 text-xs font-bold uppercase tracking-wider" style={{ color: tier.color }}>
                  {tier.label[lang]}
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {home && rows && rows.length > HOME_LIMIT && (
        <div className="text-center">
          <Link to="/wall" className="btn-chunky inline-block rounded-full bg-cream px-6 py-3 font-display font-extrabold text-char">
            {t.all(rows.length)}
          </Link>
        </div>
      )}
    </div>
  )
}
