import { useEffect, useState } from 'react'

const KEY = 'job-tracker-theme'

function getInitialTheme() {
  if (typeof localStorage !== 'undefined') {
    const stored = localStorage.getItem(KEY)
    if (stored === 'light' || stored === 'dark') return stored
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark'
  }
  return 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem(KEY, theme)
    } catch {
      /* ignore */
    }
  }, [theme])

  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  return { theme, toggle }
}

const BACKUP_KEY = 'job-tracker-last-backup'

export function getLastBackupAt() {
  try {
    return localStorage.getItem(BACKUP_KEY) || ''
  } catch {
    return ''
  }
}

export function setLastBackupAt(value) {
  try {
    localStorage.setItem(BACKUP_KEY, value)
  } catch {
    /* ignore */
  }
}
