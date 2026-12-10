import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { roastUrl, type Lang, type Roast } from '../lib/supabase'
import { RoastResult } from '../components/RoastResult'

const T = {
  en: {
    tag: 'Paste your landing page.',
    tag2: 'Get roasted.',
    sub: 'An AI growth marketer scans your page, grades it on the Roast Meter, and tells you exactly what to fix. Brutally. Lovingly.',
    url: 'yourstartup.com',
    desc: 'Optional: what does it do, in one line? (helps for JS-heavy pages)',
    go: 'Roast my page 🔥',
    loading: ['Preheating the oven…', 'Fetching your hero section…', 'Reading your headline… hmm.', 'Counting your CTAs…', 'Looking for social proof… still looking…', 'Checking your forms for friction…', 'Asking the head chef…', 'Plating the roast…'],
  },
  ko: {
    tag: '랜딩 페이지를 붙여넣고,',
    tag2: '구워지세요.',
    sub: 'AI 그로스 마케터가 페이지를 스캔하고 로스트 미터로 채점한 뒤, 뭘 고쳐야 하는지 정확히 알려줍니다. 잔인하게. 애정을 담아.',
    url: 'yourstartup.com',
    desc: '선택: 한 줄로 뭐 하는 서비스인가요? (JS 위주 페이지면 도움 됨)',
    go: '내 페이지 굽기 🔥',
    loading: ['오븐 예열 중…', '히어로 섹션 가져오는 중…', '헤드라인 읽는 중… 음.', 'CTA 버튼 세는 중…', '사회적 증거 찾는 중… 아직 찾는 중…', '폼 마찰 체크 중…', '수석 셰프에게 물어보는 중…', '로스트 플레이팅 중…'],
  },
}

export default function Home() {
  const [lang, setLang] = useState<Lang>(() => (navigator.language.startsWith('ko') ? 'ko' : 'en'))
  const [url, setUrl] = useState('')
  const [desc, setDesc] = useState('')
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<Roast | null>(null)
  const nav = useNavigate()
  const t = T[lang]

  useEffect(() => {
    if (!loading) return
    setStep(0)
    const id = setInterval(() => setStep((s) => Math.min(s + 1, t.loading.length - 1)), 1700)
    return () => clearInterval(id)
  }, [loading, t.loading.length])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!url.trim() || loading) return
    setError(null)
    setLoading(true)
    try {
      const r = await roastUrl(url.trim(), desc.trim(), lang)
      setResult(r)
      window.history.replaceState(null, '', `/r/${r.id}`)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  if (result)
    return (
      <RoastResult
        r={result}
        onAgain={() => {
          setResult(null)
          setUrl('')
          setDesc('')
          nav('/')
        }}
      />
    )

  return (
    <div className="space-y-10">
      <div className="flex justify-end">
        <div className="inline-flex rounded-full border-[3px] border-cream p-1 font-display font-bold">
          {(['en', 'ko'] as Lang[]).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`rounded-full px-4 py-1 transition ${lang === l ? 'bg-flame text-char' : 'text-cream/70'}`}
            >
              {l === 'en' ? 'EN' : '한국어'}
            </button>
          ))}
        </div>
      </div>

      <div className="text-center space-y-4">
        <div className="text-7xl animate-wobble inline-block">🔥</div>
        <h1 className="font-display text-5xl sm:text-7xl font-extrabold leading-[0.95] tracking-tight">
          {t.tag}
          <br />
          <span className="inline-block -rotate-2 mt-2 rounded-2xl bg-ember px-4 text-char shadow-[6px_6px_0_#fff4e0]">{t.tag2}</span>
        </h1>
        <p className="mx-auto max-w-xl text-cream/75 text-lg">{t.sub}</p>
      </div>

      <form onSubmit={submit} className="sticker bg-ash p-5 sm:p-6 space-y-3 rotate-[0.5deg]">
        <div className="flex items-center gap-2 rounded-2xl bg-char px-4 border-[3px] border-cream/30 focus-within:border-flame">
          <span className="text-cream/50 font-mono">https://</span>
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={t.url}
            disabled={loading}
            autoFocus
            inputMode="url"
            className="w-full bg-transparent py-4 text-xl font-display font-bold outline-none placeholder:text-cream/25"
          />
        </div>
        <input
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder={t.desc}
          maxLength={200}
          disabled={loading}
          className="w-full rounded-2xl bg-char px-4 py-3 border-[3px] border-cream/15 outline-none focus:border-flame placeholder:text-cream/30"
        />
        <button
          disabled={loading || !url.trim()}
          className="btn-chunky w-full rounded-2xl bg-flame py-4 font-display text-2xl font-extrabold text-char disabled:opacity-60"
        >
          {loading ? <span className="inline-block animate-wobble">🍳 {t.loading[step]}</span> : t.go}
        </button>
        {error && <p className="rounded-xl bg-meat/20 px-4 py-3 font-semibold">💥 {error}</p>}
      </form>

      <div className="flex justify-center gap-6 text-center text-sm text-cream/60">
        <div><div className="text-3xl">💀</div>Burnt</div>
        <div><div className="text-3xl">🥩</div>Raw</div>
        <div><div className="text-3xl">🍖</div>Medium</div>
        <div><div className="text-3xl">👨‍🍳</div>Chef's Kiss</div>
      </div>
    </div>
  )
}
