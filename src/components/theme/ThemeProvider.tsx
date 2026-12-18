'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { Toaster } from 'sonner'

export type ThemeMode = 'light' | 'dark'

interface ThemeContextValue {
  theme: ThemeMode
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
}

const STORAGE_KEY = 'barberos-theme'

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  setTheme: () => {},
  toggleTheme: () => {},
})

function applyThemeToDocument(nextTheme: ThemeMode) {
  if (typeof document === 'undefined') return

  const root = document.documentElement
  root.classList.remove('light', 'dark')
  root.classList.add(nextTheme)
  root.style.colorScheme = nextTheme

  const themeColor = nextTheme === 'dark' ? '#07080B' : '#F4F6F9'
  const metas = document.querySelectorAll('meta[name="theme-color"]')
  if (metas.length > 0) {
    metas.forEach((meta) => meta.setAttribute('content', themeColor))
  } else if (document.head) {
    const meta = document.createElement('meta')
    meta.name = 'theme-color'
    meta.content = themeColor
    document.head.appendChild(meta)
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>('light')

  useEffect(() => {
    let initial: ThemeMode = 'light'
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      initial = saved === 'dark' ? 'dark' : 'light'
    } catch {
      initial = 'light'
    }
    applyThemeToDocument(initial)
    const rafId = window.requestAnimationFrame(() => {
      setThemeState((prev) => (prev === initial ? prev : initial))
    })

    function handleStorage(e: StorageEvent) {
      if (e.key === STORAGE_KEY) {
        const next: ThemeMode = e.newValue === 'dark' ? 'dark' : 'light'
        setThemeState(next)
        applyThemeToDocument(next)
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  function setTheme(next: ThemeMode) {
    setThemeState(next)
    applyThemeToDocument(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
      document.cookie = `${STORAGE_KEY}=${next}; path=/; max-age=31536000; SameSite=Lax`
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  function toggleTheme() {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
      <Toaster richColors position="top-right" theme={theme} />
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
