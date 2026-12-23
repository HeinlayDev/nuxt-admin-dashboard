// Light / dark / system theme, saved in localStorage.
// Sets data-theme on <html>; main.css reads it.
export type ThemeMode = 'system' | 'light' | 'dark'

const STORAGE_KEY = 'admin-theme'

export function useTheme() {
  const mode = useState<ThemeMode>('theme-mode', () => 'system')

  function apply(value: ThemeMode) {
    if (!import.meta.client) return
    const root = document.documentElement
    if (value === 'system') delete root.dataset.theme
    else root.dataset.theme = value
  }

  function setMode(value: ThemeMode) {
    mode.value = value
    apply(value)
    try {
      localStorage.setItem(STORAGE_KEY, value)
    } catch {
      // Storage can be blocked (private mode, sandboxed frames). The theme still works for this visit.
    }
  }

  function load() {
    let saved: string | null = null
    try {
      saved = localStorage.getItem(STORAGE_KEY)
    } catch {
      saved = null
    }
    if (saved === 'light' || saved === 'dark' || saved === 'system') mode.value = saved
    apply(mode.value)
  }

  // Cycles system -> light -> dark, for the top bar button.
  function toggle() {
    const isDark = mode.value === 'dark'
      || (mode.value === 'system' && import.meta.client && window.matchMedia('(prefers-color-scheme: dark)').matches)
    setMode(isDark ? 'light' : 'dark')
  }

  return { mode, setMode, load, toggle }
}
