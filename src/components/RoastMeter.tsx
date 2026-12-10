import { tierFor, TIERS } from '../lib/meter'
import type { Lang } from '../lib/supabase'

export function RoastMeter({ score, lang }: { score: number; lang: Lang }) {
  const tier = tierFor(score)
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative animate-stamp" style={{ color: tier.color }}>
        <div className="rounded-full border-[6px] border-current bg-char px-8 py-5 text-center shadow-[8px_8px_0_#ff5a1f]">
          <div className="text-6xl leading-none">{tier.emoji}</div>
          <div className="font-display text-6xl font-extrabold leading-none mt-1">{score}%</div>
          <div className="font-display text-lg font-extrabold uppercase tracking-wider mt-1">{tier.label[lang]}</div>
        </div>
      </div>
      <p className="text-cream/80 text-sm">{tier.blurb[lang]}</p>
      <div className="w-full max-w-md">
        <div className="relative h-5 rounded-full border-[3px] border-cream bg-ash overflow-hidden">
          <div
            className="h-full animate-grow"
            style={{ width: `${score}%`, background: 'linear-gradient(90deg,#8b8b8b,#ff4d6d 35%,#ff8a1f 60%,#ffb800)' }}
          />
        </div>
        <div className="mt-1 flex justify-between text-xl">
          {[...TIERS].reverse().map((t) => (
            <span key={t.key} title={t.label[lang]} className={t.key === tier.key ? 'animate-wobble' : 'opacity-40'}>
              {t.emoji}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
