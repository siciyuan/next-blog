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

/** 导航菜单：按路径给英文文案（覆盖 config.navigation 里的中文 label） */
const NAV_PATH_EN: Record<string, string> = {
  '/': 'Home',
  '/archives': 'Archives',
  '/categories': 'Categories',
  '/tags': 'Tags',
  '/about': 'About',
  '/links': 'Friend Links',
}

/** 自定义菜单项：按常见中文名兜底 */
const NAV_LABEL_EN: Record<string, string> = {
  首页: 'Home',
  归档: 'Archives',
  分类: 'Categories',
  标签: 'Tags',
  关于: 'About',
  友链: 'Friend Links',
  友情链接: 'Friend Links',
  留言: 'Guestbook',
}

/** 菜单项英文文案；未识别时回退到配置原文 */
export function navLabelEn(path: string, label: string): string {
  const key = path.replace(/\/+$/, '') || '/'
  return NAV_PATH_EN[key] || NAV_LABEL_EN[label] || label
}

/** 侧边栏 widget 标签（移动端标签栏）英文映射 */
const WIDGET_EN: Record<string, string> = {
  stats: 'Stats',
  social: 'Social',
  menu: 'Menu',
  recent_posts: 'Recent',
  categories: 'Categories',
  tagcloud: 'Tags',
  links: 'Links',
  toc_slot: 'Contents',
}

export function widgetLabelEn(id: string, zhLabel: string): string {
  return WIDGET_EN[id] || zhLabel
}

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** 归档月份："03" → "Mar"（中文侧仍显示"03 月"） */
export function monthEn(month: string): string {
  const i = Number(month) - 1
  return MONTHS_EN[i] || month
}
