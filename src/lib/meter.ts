import type { Lang } from './supabase'

export type Tier = { key: string; emoji: string; label: Record<Lang, string>; blurb: Record<Lang, string>; color: string }

export const TIERS: Tier[] = [
  { key: 'chefs_kiss', emoji: '👨‍🍳', label: { en: "Chef's Kiss", ko: '셰프의 키스' }, blurb: { en: 'Perfectly roasted. Annoyingly good.', ko: '완벽하게 구워졌다. 짜증날 만큼 좋음.' }, color: '#ffb800' },
  { key: 'medium', emoji: '🍖', label: { en: 'Medium', ko: '미디엄' }, blurb: { en: 'Edible. Needs more heat.', ko: '먹을 만함. 불 조금 더.' }, color: '#ff8a1f' },
  { key: 'raw', emoji: '🥩', label: { en: 'Raw', ko: '날것' }, blurb: { en: 'Still mooing. Back on the grill.', ko: '아직 음매 소리 남. 다시 굽자.' }, color: '#ff4d6d' },
  { key: 'burnt', emoji: '💀', label: { en: 'Burnt to a crisp', ko: '새까맣게 탐' }, blurb: { en: 'Call the fire department.', ko: '119 불러.' }, color: '#8b8b8b' },
]

export function tierFor(score: number): Tier {
  if (score >= 80) return TIERS[0]
  if (score >= 55) return TIERS[1]
  if (score >= 30) return TIERS[2]
  return TIERS[3]
}
