// ============================================================
// 轻量多语言（UI 文案）—— 只做界面语言，不翻译文章内容
// 默认语言由 config.site.language 决定；访客可在顶栏切换并记忆。
// ============================================================

export type Locale = 'zh' | 'en'

export const LOCALES: { id: Locale; label: string; short: string }[] = [
  { id: 'zh', label: '简体中文', short: '中' },
  { id: 'en', label: 'English', short: 'EN' },
]

/** 把 config.site.language（如 zh-CN / en-US）归一到内部 Locale */
export function resolveLocale(lang?: string): Locale {
  return lang && /^en/i.test(lang) ? 'en' : 'zh'
}
