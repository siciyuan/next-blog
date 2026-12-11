import yaml from 'js-yaml'
import fs from 'fs'
import path from 'path'

// ============================================================
// Site Config
// ============================================================
export interface SiteConfig {
  title: string
  subtitle: string
  description: string
  author: string
  language: string
  keywords: string[]
  url: string
  favicon?: string
  avatar?: string
  avatarRounded?: boolean
  avatarAnimate?: boolean
  /** 头像图片内容在圆形视窗内的水平微调（px，正值右移），用于修正脸部视觉不居中 */
  avatarOffsetX?: number
}

// ============================================================
// Theme Config
// ============================================================
export type ThemeLayout = 'muse' | 'mist' | 'pisces'
export type ThemeScheme = 'light' | 'dark' | 'auto'
export type CardRadius = 'none' | 'small' | 'medium' | 'large'
export type FontFamily = 'serif' | 'sans' | 'mono'
export type LinkStyle = 'always' | 'hover' | 'none'
export type AnimationSpeed = 'fast' | 'normal' | 'slow'
export type CodeTheme = 'github' | 'one-dark' | 'monokai' | 'none'

// ============================================================
// 配色方案：内置模板 + 自定义覆盖
// ============================================================
/** 内置配色方案模板 id，与 lib/color-presets.ts 中的预设一一对应 */
export type ColorSchemePreset =
  | 'next'
  | 'mint'
  | 'ocean'
  | 'purple'
  | 'rose'
  | 'forest'
  | 'sand'
  | 'midnight'

/**
 * 自定义配色覆盖：键为友好名称，值为合法 CSS 颜色（hex / rgb / 命名色）。
 * 覆盖会同时作用于亮色与暗色模式（在所选模板之上叠加）。
 */
export const CUSTOM_COLOR_KEYS = {
  accent: '--accent-color',
  primary: '--primary-color',
  primaryHover: '--primary-hover',
  bg: '--bg-color',
  text: '--text-color',
  heading: '--heading-color',
  card: '--secondary-bg',
  border: '--border-color',
  borderLight: '--border-light',
  muted: '--muted-color',
  link: '--link-color',
  linkHover: '--link-hover',
  codeBg: '--code-bg',
  codeColor: '--code-color',
  blockquoteBg: '--blockquote-bg',
  blockquoteBorder: '--blockquote-border',
  tocBg: '--toc-bg',
} as const

export type CustomColors = Partial<Record<keyof typeof CUSTOM_COLOR_KEYS, string>>

export interface ThemeConfig {
  layout: ThemeLayout
  scheme: ThemeScheme
  primaryColor: string
  accentColor: string
  /** 配色方案模板，默认 next（经典 NexT 橙） */
  colorScheme: ColorSchemePreset
  /** 自定义配色覆盖（叠加在所选模板之上，亮/暗模式同时生效） */
  colors?: CustomColors
  /** 顶栏 / 头部背景透明度 0-100，越大越不透明（默认 85） */
  headerOpacity: number
  /** 下拉菜单 / 抽屉 / 弹层等面板背景透明度 0-100（默认 92） */
  panelOpacity: number
  showToc: boolean
  tocCollapsed: boolean
  showBackToTop: boolean
  showReadingProgress: boolean
  postsPerPage: number
  codeTheme: CodeTheme
  cardRadius: CardRadius
  showPostCover: boolean
  showExcerpt: boolean
  excerptLength: number
  fontFamily: FontFamily
  linkStyle: LinkStyle
  animationSpeed: AnimationSpeed
}

// ============================================================
// Navigation
// ============================================================
export type NavBadgeType = 'posts' | 'categories' | 'tags' | undefined

export interface NavItem {
  label: string
  path: string
  icon?: string
  badge?: NavBadgeType
}

// ============================================================
// Sidebar
// ============================================================
export type SidebarPosition = 'left' | 'right'
export type SidebarWidget =
  | 'profile'
  | 'stats'
  | 'social'
  | 'menu'
  | 'recent_posts'
  | 'categories'
  | 'tagcloud'
  | 'links'
  // pisces 布局专用：文章目录挂到侧栏面板顶部
  | 'toc_slot'

export interface SidebarConfig {
  position: SidebarPosition
  sticky: boolean
  width: number
  widgets: SidebarWidget[]
  recentPostsCount: number
}

// ============================================================
// Social
// ============================================================
export interface SocialItem {
  name: string
  url: string
  icon: string
}

// ============================================================
// Friend Links
// ============================================================
export interface LinkItem {
  name: string
  url: string
  avatar?: string
  description?: string
}

// ============================================================
// Footer
// ============================================================
export interface FooterConfig {
  since: number
  powered: boolean
  beian?: string
  beianPublic?: string
  custom?: string
  showCopyright: boolean
  creativeCommons: boolean
}

// ============================================================
// Comments
// ============================================================
export type CommentProvider = 'giscus' | 'utterances' | 'disqus' | 'waline'

export interface CommentConfig {
  enable: boolean
  provider?: CommentProvider
  repo?: string
  repoId?: string
  category?: string
  categoryId?: string
  // waline 服务端地址
  serverURL?: string
  // disqus 短域名
  shortname?: string
}

// ============================================================
// Search
// ============================================================
export interface SearchConfig {
  enable: boolean
  placeholder: string
  hotkey: boolean
}

// ============================================================
// Visit Counter（访问计数器：busuanzi / vercount / saobby）
// ============================================================
export type CounterProvider = 'busuanzi' | 'vercount' | 'saobby'

export interface CounterConfig {
  enable: boolean
  provider: CounterProvider
  /** saobby 计数器 ID（https://w.saobby.com/w/<id>），仅 provider=saobby 时必填 */
  saobbyId?: string
  /** 页脚显示总访问量 */
  showSitePv: boolean
  /** 页脚显示总访客数 */
  showSiteUv: boolean
  /** 文章页 meta 显示本页阅读量（busuanzi / vercount 支持按页统计） */
  showPagePv: boolean
}

// ============================================================
// Post Detail
// ============================================================
export interface PostConfig {
  showNav: boolean
  showUpdated: boolean
  showWordCount: boolean
  showReadingTime: boolean
  showCopyright: boolean
  copyrightText: string
  showLineNumber: boolean
  showCopyButton: boolean
}

// ============================================================
// Custom Injections（全局自定义组件 / 脚本）
// ============================================================
export interface CustomScript {
  /** 外部脚本地址，与 inline 二选一 */
  src?: string
  /** 内联脚本代码，与 src 二选一 */
  inline?: string
  /** 唯一 id，用于避免重复注入 */
  id?: string
  async?: boolean
  defer?: boolean
  module?: boolean
  crossOrigin?: 'anonymous' | 'use-credentials'
  integrity?: string
  referrerPolicy?: string
  /** 其他自定义属性，例如 { 'data-foo': 'bar' } */
  attributes?: Record<string, string>
}

export interface CustomHtmlBlock {
  /** 插入位置，默认 bodyEnd */
  position?: 'bodyStart' | 'bodyEnd'
  /** 原始 HTML 片段，可用于固定浮层、挂件等 */
  content: string
}

export interface CustomConfig {
  /** 全站注入的脚本，挂载后始终保留在页面上 */
  scripts?: CustomScript[]
  /** 全站注入的 HTML 组件 */
  html?: CustomHtmlBlock[]
}

// ============================================================
// Root Config
// ============================================================
export interface BlogConfig {
  site: SiteConfig
  theme: ThemeConfig
  nav: NavItem[]
  sidebar: SidebarConfig
  social: SocialItem[]
  links: LinkItem[]
  footer: FooterConfig
  comments: CommentConfig
  counter: CounterConfig
  search: SearchConfig
  post: PostConfig
  custom?: CustomConfig
  customCss?: string
  customJs?: string
}

let cachedConfig: BlogConfig | null = null

export async function getConfig(): Promise<BlogConfig> {
  if (cachedConfig) return cachedConfig
  const configPath = path.join(process.cwd(), 'content', 'config.yml')
  const file = fs.readFileSync(configPath, 'utf8')
  const raw = yaml.load(file) as Partial<BlogConfig>

  // 应用默认值，保证向后兼容
  cachedConfig = {
    site: {
      title: 'My Blog',
      subtitle: '',
      description: '',
      author: 'Author',
      language: 'zh-CN',
      keywords: [],
      url: '',
      favicon: '/favicon.ico',
      avatar: '',
      avatarRounded: true,
      avatarAnimate: true,
      avatarOffsetX: 0,
      ...raw.site,
    },
    theme: {
      layout: 'muse',
      scheme: 'auto',
      primaryColor: '#222',
      accentColor: '#fc6423',
      colorScheme: 'next',
      colors: {},
      headerOpacity: 85,
      panelOpacity: 92,
      showToc: true,
      tocCollapsed: false,
      showBackToTop: true,
      showReadingProgress: true,
      postsPerPage: 10,
      codeTheme: 'github',
      cardRadius: 'medium',
      showPostCover: true,
      showExcerpt: true,
      excerptLength: 200,
      fontFamily: 'sans',
      linkStyle: 'hover',
      animationSpeed: 'normal',
      ...raw.theme,
    },
    nav: raw.nav ?? [
      { label: '首页', path: '/', icon: 'home' },
      { label: '归档', path: '/archives/', icon: 'archive' },
      { label: '关于', path: '/about/', icon: 'user' },
    ],
    sidebar: {
      position: 'right',
      sticky: true,
      width: 280,
      widgets: ['profile', 'social', 'recent_posts', 'categories', 'tagcloud'],
      recentPostsCount: 5,
      ...raw.sidebar,
    },
    social: raw.social ?? [],
    links: raw.links ?? [],
    footer: {
      since: new Date().getFullYear(),
      powered: true,
      beian: '',
      beianPublic: '',
      custom: '',
      showCopyright: true,
      creativeCommons: false,
      ...raw.footer,
    },
    comments: {
      enable: false,
      provider: 'giscus',
      ...raw.comments,
    },
    counter: {
      enable: false,
      provider: 'busuanzi',
      saobbyId: '',
      showSitePv: true,
      showSiteUv: true,
      showPagePv: true,
      ...raw.counter,
    },
    search: {
      enable: true,
      placeholder: '搜索文章...',
      hotkey: true,
      ...raw.search,
    },
    post: {
      showNav: true,
      showUpdated: true,
      showWordCount: true,
      showReadingTime: true,
      showCopyright: false,
      copyrightText: '本文采用 CC BY-NC-SA 4.0 协议，转载请注明出处。',
      showLineNumber: true,
      showCopyButton: true,
      ...raw.post,
    },
    custom: {
      scripts: [],
      html: [],
      ...raw.custom,
    },
    customCss: raw.customCss ?? '',
    customJs: raw.customJs ?? '',
  } as BlogConfig

  return cachedConfig
}

export function clearConfigCache() {
  cachedConfig = null
}
