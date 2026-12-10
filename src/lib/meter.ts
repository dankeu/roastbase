import type { Lang } from './supabase'

export type Tier = { key: string; emoji: string; label: Record<Lang, string>; blurb: Record<Lang, string>; color: string }

// Keep in sync with README.md → Roast Meter.
export const TIERS: Tier[] = [
  { key: 'chefs_kiss', emoji: '👨‍🍳', label: { en: "Chef's Kiss", ko: '셰프 인정' }, blurb: { en: 'Perfectly roasted. Annoyingly good.', ko: '이건 인정. 얄미울 정도로 잘 만듦.' }, color: '#ffb800' },
  { key: 'medium', emoji: '🍖', label: { en: 'Medium', ko: '미디엄' }, blurb: { en: 'Edible. Needs more heat.', ko: '먹을 만은 한데, 불 조금만 더.' }, color: '#ff8a1f' },
  { key: 'raw', emoji: '🥩', label: { en: 'Raw', ko: '덜 익음' }, blurb: { en: 'Still mooing. Back on the grill.', ko: '아직 핏기 보임. 다시 불판으로.' }, color: '#ff4d6d' },
  { key: 'burnt', emoji: '💀', label: { en: 'Burnt to a crisp', ko: '숯검댕이' }, blurb: { en: 'Call the fire department.', ko: '이 정도면 119 불러야 함.' }, color: '#8b8b8b' },
]

export function tierFor(score: number): Tier {
  if (score >= 80) return TIERS[0]
  if (score >= 55) return TIERS[1]
  if (score >= 30) return TIERS[2]
  return TIERS[3]
}

export const CATEGORY_LABELS: Record<string, Record<Lang, string>> = {
  headline: { en: 'Headline clarity', ko: '헤드라인 명확성' },
  value_prop: { en: 'Value prop', ko: '가치 제안' },
  cta: { en: 'Call to action', ko: 'CTA (행동 유도)' },
  social_proof: { en: 'Social proof', ko: '신뢰 요소' },
  friction: { en: 'Friction', ko: '이탈 장벽' },
  polish: { en: 'Polish', ko: '완성도' },
}

export const PROOF_LABELS: Record<string, Record<Lang, string>> = {
  testimonials: { en: 'testimonials', ko: '고객 후기' },
  'trusted by / logos': { en: 'trusted by / logos', ko: '고객사 로고' },
  'ratings / stars': { en: 'ratings / stars', ko: '별점·평점' },
  'user numbers': { en: 'user numbers', ko: '사용자 수' },
}

export function setDocLang(lang: Lang) {
  document.documentElement.lang = lang
}
