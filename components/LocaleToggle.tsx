'use client'

import { useState } from 'react'
import { Languages } from 'lucide-react'
import { useLocale } from './useLocale'
import { LOCALES } from '@/lib/i18n'

/**
 * 顶栏语言切换（简体中文 / English）：
 * 切换后写入 localStorage（key: locale），并即时更新 <html data-locale>，
 * 所有 <T> 文案与客户端组件文案随之切换，无需刷新。
 */
export default function LocaleToggle() {
  const { locale, setLocale } = useLocale()
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="p-2 rounded-lg hover:bg-[var(--border-color)] transition-colors text-[var(--text-color)]"
        aria-label={locale === 'zh' ? '切换语言' : 'Switch language'}
        title={locale === 'zh' ? '语言 / Language' : 'Language / 语言'}
      >
        <Languages size={17} />
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-40 overflow-hidden rounded-lg glass-panel border border-[var(--border-color)] shadow-xl z-50 py-1"
          onMouseDown={(e) => e.preventDefault()}
        >
          {LOCALES.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setLocale(item.id)
                setOpen(false)
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
                locale === item.id
                  ? 'text-[var(--accent-color)] bg-[color-mix(in_srgb,var(--accent-color)_10%,transparent)]'
                  : 'text-[var(--text-color)] hover:bg-[var(--bg-color)]'
              }`}
            >
              <span className="w-6 text-xs font-semibold opacity-70">{item.short}</span>
              <span>{item.label}</span>
              {locale === item.id && <span className="ml-auto">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
