import { useState } from 'react'

export function useDarkMode() {
  // public/theme.js has already applied the class before first paint.
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains('dark')
  )

  function toggle() {
    const next = !isDark
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch {
      // Storage can be blocked; the choice then lasts for this visit.
    }
    setIsDark(next)
  }

  return { isDark, toggle }
}
