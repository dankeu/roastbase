import { useSyncExternalStore } from 'react'
import type { Lang } from './supabase'
import { setDocLang } from './meter'

const KEY = 'roastbase.lang'
const listeners = new Set<() => void>()

let current: Lang = (() => {
  const saved = localStorage.getItem(KEY)
  if (saved === 'en' || saved === 'ko') return saved
  return navigator.language.startsWith('ko') ? 'ko' : 'en'
})()
setDocLang(current)

export function setLang(l: Lang) {
  current = l
  localStorage.setItem(KEY, l)
  setDocLang(l)
  listeners.forEach((fn) => fn())
}

export function useLang(): [Lang, (l: Lang) => void] {
  const lang = useSyncExternalStore(
    (fn) => {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    () => current,
  )
  return [lang, setLang]
}
