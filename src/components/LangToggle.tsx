import { useLang } from '../lib/lang'
import type { Lang } from '../lib/supabase'

export function LangToggle() {
  const [lang, setLang] = useLang()
  return (
    <div className="inline-flex rounded-full border-[3px] border-cream p-1 font-display font-bold text-sm">
      {(['en', 'ko'] as Lang[]).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          className={`rounded-full px-3 py-0.5 transition ${lang === l ? 'bg-flame text-char' : 'text-cream/70'}`}
        >
          {l === 'en' ? 'EN' : '한국어'}
        </button>
      ))}
    </div>
  )
}
