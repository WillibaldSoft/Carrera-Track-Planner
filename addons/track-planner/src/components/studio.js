import { useTranslation } from 'react-i18next'
import { useState } from 'react'
export function useWords() {
  const { i18n } = useTranslation()
  const lang = i18n.language.slice(0, 2)
  return (de, en, fr) => (lang === 'de' ? de : lang === 'fr' ? fr : en)
}
export function local(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('ctp.' + key)) ?? fallback
  } catch {
    return fallback
  }
}
export function persist(key, value) {
  try {
    localStorage.setItem('ctp.' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
export function usePreference(key, initial) {
  const [value, set] = useState(() => local(key, initial))
  return [
    value,
    (next) => {
      set(next)
      persist(key, next)
    },
  ]
}
export function saveFile(data, name) {
  const link = document.createElement('a')
  link.download = name
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
