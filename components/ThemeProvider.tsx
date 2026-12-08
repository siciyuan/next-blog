'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import type { ThemeScheme, ColorSchemePreset } from '@/lib/config'
import { PRESET_LIST } from '@/lib/color-presets'

type ResolvedTheme = 'light' | 'dark'

/** palette 为 null 表示「跟随站点配置」（不施加 scheme 类，使用 :root 注入值） */
type PaletteSelection = ColorSchemePreset | null

interface ThemeContextType {
  theme: ResolvedTheme
  scheme: ThemeScheme
  setScheme: (s: ThemeScheme) => void
  /** 用户在顶栏选择的配色模板；null 表示跟随站点配置 */
  palette: PaletteSelection
  /** 站点 config 中配置的默认模板（用于「跟随配置」态高亮） */
  sitePalette: ColorSchemePreset
  setPalette: (p: PaletteSelection) => void
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  scheme: 'auto',
  setScheme: () => {},
  palette: null,
  sitePalette: 'next',
  setPalette: () => {},
  toggleTheme: () => {},
})

const VALID_PALETTES = new Set<ColorSchemePreset>(PRESET_LIST.map((p) => p.id))

function resolveTheme(scheme: ThemeScheme, prefersDark: boolean): ResolvedTheme {
  if (scheme === 'auto') return prefersDark ? 'dark' : 'light'
  return scheme
}

/** 清除 html 上所有 scheme-* 类 */
function clearSchemeClasses() {
  const root = document.documentElement
  PRESET_LIST.forEach((p) => root.classList.remove(`scheme-${p.id}`))
}

export function ThemeProvider({
  children,
  initialScheme = 'auto',
  initialPalette = 'next',
}: {
  children: ReactNode
  initialScheme?: ThemeScheme
  initialPalette?: ColorSchemePreset
}) {
  const [scheme, setSchemeState] = useState<ThemeScheme>(initialScheme)
  const [palette, setPaletteState] = useState<PaletteSelection>(null)
  const [theme, setTheme] = useState<ResolvedTheme>('light')
  const [mounted, setMounted] = useState(false)

  // 初始化：读取 localStorage 并跟随系统
  useEffect(() => {
    setMounted(true)
    const savedScheme = (localStorage.getItem('theme-scheme') as ThemeScheme | null) || initialScheme
    setSchemeState(savedScheme)

    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const resolved = resolveTheme(savedScheme, mql.matches)
    setTheme(resolved)
    document.documentElement.classList.toggle('dark', resolved === 'dark')

    const onChange = (e: MediaQueryListEvent) => {
      setSchemeState((curr) => {
        if (curr !== 'auto') return curr
        const next = e.matches ? 'dark' : 'light'
        setTheme(next)
        document.documentElement.classList.toggle('dark', next === 'dark')
        return curr
      })
    }

    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    } else {
      mql.addListener(onChange)
      return () => mql.removeListener(onChange)
    }
  }, [initialScheme])

  // 初始化配色：读取 localStorage 中用户上次选择的模板（无闪烁脚本已提前加类，这里同步 state）
  useEffect(() => {
    const saved = localStorage.getItem('color-scheme') as ColorSchemePreset | null
    if (saved && VALID_PALETTES.has(saved)) {
      setPaletteState(saved)
    } else {
      // 未保存 → 跟随站点配置；确保没有残留 scheme 类
      clearSchemeClasses()
      setPaletteState(null)
    }
    // 仅挂载时执行一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const setScheme = (s: ThemeScheme) => {
    localStorage.setItem('theme-scheme', s)
    setSchemeState(s)
    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const resolved = resolveTheme(s, mql.matches)
    setTheme(resolved)
    document.documentElement.classList.toggle('dark', resolved === 'dark')
  }

  const setPalette = (p: PaletteSelection) => {
    clearSchemeClasses()
    if (p === null) {
      localStorage.removeItem('color-scheme')
    } else if (VALID_PALETTES.has(p)) {
      document.documentElement.classList.add(`scheme-${p}`)
      localStorage.setItem('color-scheme', p)
    }
    setPaletteState(p)
  }

  const toggleTheme = () => {
    // 在 light / dark 间切换
    const next: ResolvedTheme = theme === 'light' ? 'dark' : 'light'
    const nextScheme: ThemeScheme = next
    setScheme(nextScheme)
  }

  if (!mounted) {
    // 防止 SSR 闪烁：用一个与主题背景相同的占位包裹
    return <div style={{ visibility: 'hidden' }}>{children}</div>
  }

  return (
    <ThemeContext.Provider
      value={{ theme, scheme, setScheme, palette, sitePalette: initialPalette, setPalette, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
