'use client'

import { useState } from 'react'
import { Palette, Check, Sparkles } from 'lucide-react'
import { useTheme } from './ThemeProvider'
import { useLocale } from './useLocale'
import { PRESET_LIST } from '@/lib/color-presets'
import type { ColorSchemePreset } from '@/lib/config'

/**
 * 顶栏配色方案选择器：
 * - 列出所有内置模板，点击实时切换（写入 localStorage，刷新保留）
 * - 「跟随站点配置」清除用户选择，回退到 config.theme.colorScheme
 * - 下拉面板使用 .glass-panel，与顶栏 / 主题菜单保持一致的透明度
 */
export default function PaletteToggle() {
  const { palette, setPalette } = useTheme()
  const { locale } = useLocale()
  const [open, setOpen] = useState(false)
  const zh = locale === 'zh'

  const rows: { id: ColorSchemePreset | null; name: string; swatch?: string }[] = [
    { id: null, name: zh ? '跟随站点配置' : 'Follow site default' },
    ...PRESET_LIST.map((p) => ({ id: p.id, name: zh ? p.name : p.nameEn, swatch: p.swatch })),
  ]

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="p-2 rounded-lg hover:bg-[var(--border-color)] transition-colors text-[var(--text-color)]"
        aria-label={zh ? '切换配色方案' : 'Switch color scheme'}
        title={zh ? '配色方案' : 'Color scheme'}
      >
        <Palette size={17} />
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-44 overflow-hidden rounded-lg glass-panel border border-[var(--border-color)] shadow-xl z-50 py-1"
          onMouseDown={(e) => e.preventDefault()}
        >
          {rows.map((row) => {
            const checked = palette === row.id
            return (
              <button
                key={row.id ?? 'default'}
                onClick={() => {
                  setPalette(row.id)
                  setOpen(false)
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
                  checked
                    ? 'text-[var(--accent-color)] bg-[color-mix(in_srgb,var(--accent-color)_10%,transparent)]'
                    : 'text-[var(--text-color)] hover:bg-[var(--bg-color)]'
                }`}
              >
                {row.id === null ? (
                  <Sparkles size={15} className="shrink-0" />
                ) : (
                  <span
                    className="w-4 h-4 rounded-full border border-[var(--border-color)] shrink-0"
                    style={{ backgroundColor: row.swatch }}
                    aria-hidden
                  />
                )}
                <span>{row.name}</span>
                {checked && <span className="ml-auto">✓</span>}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
