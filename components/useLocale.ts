'use client'

import { useEffect, useState } from 'react'
import type { Locale } from '@/lib/i18n'

/** 应用语言：更新 <html data-locale/lang>、持久化并广播事件 */
export function applyLocale(locale: Locale) {
  const root = document.documentElement
  root.dataset.locale = locale
  root.lang = locale === 'zh' ? 'zh-CN' : 'en'
  try {
    localStorage.setItem('locale', locale)
  } catch {
    // 隐私模式下忽略
  }
  window.dispatchEvent(new Event('localechange'))
}

/**
 * 客户端读取/切换当前语言。初始值固定为 zh 以保证与 SSR 一致（本站默认中文），
 * 挂载后再从 <html data-locale> 同步（该属性已由首屏内联脚本设置）。
 */
export function useLocale() {
  const [locale, setLocaleState] = useState<Locale>('zh')

  useEffect(() => {
    const read = (): Locale =>
      document.documentElement.dataset.locale === 'en' ? 'en' : 'zh'
    setLocaleState(read())
    const onChange = () => setLocaleState(read())
    window.addEventListener('localechange', onChange)
    return () => window.removeEventListener('localechange', onChange)
  }, [])

  return { locale, setLocale: applyLocale }
}
