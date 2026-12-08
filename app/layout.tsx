import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/ThemeProvider'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Sidebar from '@/components/Sidebar'
import RippleEffect from '@/components/RippleEffect'
import CursorGlow from '@/components/CursorGlow'
import ScrollReveal from '@/components/ScrollReveal'
import CustomScripts from '@/components/CustomScripts'
import CustomHtml from '@/components/CustomHtml'
import { getConfig, type BlogConfig, type ThemeLayout, CUSTOM_COLOR_KEYS, type CustomColors } from '@/lib/config'
import { getPalette, PRESET_LIST } from '@/lib/color-presets'
import { resolveLocale } from '@/lib/i18n'
import { siteBase, ogLocale, siteJsonLd } from '@/lib/seo'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  // optional = 零字体阻塞：100ms 内没加载完就用回退字体，
  // 避免 FCP 被 Google Fonts 拖慢（SI 的第一元凶）
  display: 'optional',
  adjustFontFallback: true,
  preload: true,
})

// ============================================================
// 根据主题配置生成动态 CSS 变量注入
// 注入顺序（后者覆盖前者）：
//   1) globals.css 默认值（next 模板）
//   2) 所选配色模板（colorScheme）的亮 / 暗变量
//   3) 兼容旧字段 primaryColor / accentColor
//   4) 自定义配色覆盖（theme.colors）
//   5) 所有模板的 .scheme-* 运行时类（供顶栏选择器实时切换）
// ============================================================
function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

function emitVars(vars: Record<string, string>, indent = '  ') {
  return Object.entries(vars)
    .map(([k, v]) => `${indent}${k}: ${v};`)
    .join('\n')
}

function buildThemeCss(config: BlogConfig): string {
  const { theme } = config
  const palette = getPalette(theme.colorScheme)
  const headerOpacity = clamp(theme.headerOpacity, 0, 100)
  const panelOpacity = clamp(theme.panelOpacity, 0, 100)
  const parts: string[] = []

  // 透明度与毛玻璃强度（顶栏 / 菜单共用）
  parts.push(
    `:root {\n  --header-opacity: ${headerOpacity};\n  --panel-opacity: ${panelOpacity};\n  --glass-blur: 12px;\n}`
  )

  // 所选配色模板
  parts.push(`:root {\n${emitVars(palette.light)}\n}`)
  parts.push(`.dark {\n${emitVars(palette.dark)}\n}`)

  // 兼容旧字段 primaryColor / accentColor（覆盖模板，亮暗同时生效）
  const legacy: Record<string, string> = {}
  if (theme.primaryColor) {
    legacy['--primary-color'] = theme.primaryColor
    legacy['--link-color'] = theme.primaryColor
  }
  if (theme.accentColor) {
    legacy['--accent-color'] = theme.accentColor
    legacy['--link-hover'] = theme.accentColor
    legacy['--blockquote-border'] = theme.accentColor
  }
  if (Object.keys(legacy).length) {
    parts.push(`:root {\n${emitVars(legacy)}\n}`)
    parts.push(`.dark {\n${emitVars(legacy)}\n}`)
  }

  // 自定义配色覆盖（亮暗同时生效）
  if (theme.colors && Object.keys(theme.colors).length) {
    const custom: Record<string, string> = {}
    for (const [k, v] of Object.entries(theme.colors)) {
      const cssVar = CUSTOM_COLOR_KEYS[k as keyof CustomColors]
      if (cssVar && v) custom[cssVar] = v
    }
    if (Object.keys(custom).length) {
      parts.push(`:root {\n${emitVars(custom)}\n}`)
      parts.push(`.dark {\n${emitVars(custom)}\n}`)
    }
  }

  // 运行时可切换的所有模板类（顶栏配色选择器实时切换，特异性高于 :root）
  for (const meta of PRESET_LIST) {
    const p = getPalette(meta.id)
    parts.push(`.scheme-${meta.id} {\n${emitVars(p.light)}\n}`)
    parts.push(`.dark.scheme-${meta.id} {\n${emitVars(p.dark)}\n}`)
  }

  return parts.join('\n')
}

// ============================================================
// 根据 layout 与 sidebar position 返回 main/sidebar 的顺序类
// ============================================================
function layoutDirection(layout: ThemeLayout, sidebarPosition: 'left' | 'right') {
  // 默认 muse 下侧边栏在右边
  // mist 时根据 sidebar.position
  // pisces 时根据 sidebar.position
  const sideOnLeft =
    (layout === 'mist' && sidebarPosition === 'left') ||
    (layout === 'pisces' && sidebarPosition === 'left')
  return sideOnLeft ? 'flex-col md:flex-row-reverse' : 'flex-col md:flex-row'
}

export async function generateMetadata(): Promise<Metadata> {
  const config = await getConfig()
  const base = siteBase(config)
  const ogImage = config.site.avatar ? [{ url: config.site.avatar, alt: config.site.title }] : undefined
  return {
    // metadataBase 让所有相对 OG / canonical / 图标地址自动补全为绝对 URL
    metadataBase: new URL(`${base}/`),
    title: {
      default: config.site.title,
      template: `%s | ${config.site.title}`,
    },
    description: config.site.description,
    keywords: config.site.keywords,
    authors: [{ name: config.site.author, url: `${base}/` }],
    creator: config.site.author,
    publisher: config.site.author,
    applicationName: config.site.title,
    generator: 'Next.js',
    referrer: 'origin-when-cross-origin',
    alternates: {
      canonical: '/',
      types: { 'application/rss+xml': '/rss.xml' },
    },
    openGraph: {
      title: config.site.title,
      description: config.site.description,
      type: 'website',
      siteName: config.site.title,
      url: `${base}/`,
      locale: ogLocale(config.site.language),
      images: ogImage,
    },
    twitter: {
      card: 'summary_large_image',
      title: config.site.title,
      description: config.site.description,
      images: config.site.avatar ? [config.site.avatar] : undefined,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    formatDetection: { email: false, address: false, telephone: false },
    icons: config.site.favicon ? [{ rel: 'icon', url: config.site.favicon }] : undefined,
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const config = await getConfig()
  const layoutClass = `layout-${config.theme.layout}`
  const locale = resolveLocale(config.site.language)
  const radiusClass = `card-radius-${config.theme.cardRadius}`
  const codeThemeClass = `code-theme-${config.theme.codeTheme}`
  const directionClass = layoutDirection(config.theme.layout, config.sidebar.position)
  const linkClass =
    config.theme.linkStyle === 'always'
      ? 'link-underline'
      : config.theme.linkStyle === 'hover'
      ? 'link-underline'
      : ''

  return (
    <html lang={config.site.language} data-locale={locale} suppressHydrationWarning>
      <head>
        {/* 动态主题色变量 */}
        <style
          dangerouslySetInnerHTML={{ __html: buildThemeCss(config) }}
          id="theme-css-vars"
        />
        {/* 配色方案无闪烁：首屏绘制前应用用户上次选择的 scheme 类 */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var s=localStorage.getItem('color-scheme');if(s){document.documentElement.classList.add('scheme-'+s);}}catch(e){}})();",
          }}
        />
        {/* 语言无闪烁：首屏绘制前应用用户上次选择的界面语言 */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var l=localStorage.getItem('locale');if(l==='en'||l==='zh'){document.documentElement.setAttribute('data-locale',l);document.documentElement.lang=l==='zh'?'zh-CN':'en';}}catch(e){}})();",
          }}
        />
        {/* RSS 订阅声明 */}
        <link
          rel="alternate"
          type="application/rss+xml"
          title={config.site.title}
          href="/rss.xml"
        />
        {/* LCP 优化：预加载头部头像 */}
        {config.site.avatar && (
          <link rel="preload" as="image" href={config.site.avatar} />
        )}
        {/* 自定义外部 CSS */}
        {config.customCss && <link rel="stylesheet" href={config.customCss} />}
        {/* 站点结构化数据（WebSite + Person） */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd(config)) }}
        />
      </head>
      <body
        className={`${inter.variable} font-sans antialiased ${layoutClass} ${codeThemeClass} ${linkClass}`}
      >
        <CustomHtml blocks={config.custom?.html} position="bodyStart" />
        <ThemeProvider initialScheme={config.theme.scheme} initialPalette={config.theme.colorScheme}>
          <div className="min-h-screen flex flex-col bg-[var(--bg-color)] text-[var(--text-color)]">
            <Header />
            <div className={`${radiusClass} flex-1 w-full main-container mx-auto px-4 sm:px-6 lg:px-8 py-8`}>
              <div className={`${directionClass} gap-8`}>
                <main className="content-main flex-1 min-w-0">{children}</main>
                <Sidebar />
              </div>
            </div>
            <Footer />
            {/* 鼠标 & 滚动交互特效 */}
            <ScrollReveal />
            <RippleEffect />
            <CursorGlow />
          </div>
        </ThemeProvider>
        {/* 全局自定义 HTML 组件 & 脚本 */}
        <CustomHtml blocks={config.custom?.html} position="bodyEnd" />
        <CustomScripts scripts={config.custom?.scripts} />
        {/* 自定义 JS */}
        {config.customJs && <script src={config.customJs} defer />}
      </body>
    </html>
  )
}
