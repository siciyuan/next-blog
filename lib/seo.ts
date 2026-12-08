import type { BlogConfig } from './config'

/** 站点根地址（去掉结尾斜杠），用于拼绝对 URL */
export function siteBase(config: BlogConfig): string {
  return (config.site.url || 'http://localhost:3000').replace(/\/$/, '')
}

/** 把站内路径拼成绝对 URL（canonical / OG / JSON-LD 都需要绝对地址） */
export function absUrl(pathname: string, config: BlogConfig): string {
  const base = siteBase(config)
  if (!pathname || pathname === '/') return `${base}/`
  return `${base}${pathname.startsWith('/') ? pathname : `/${pathname}`}`
}

/** Open Graph locale 形如 zh_CN / en_US */
export function ogLocale(lang?: string): string {
  if (!lang) return 'zh_CN'
  return lang.replace('-', '_')
}

/** 站点级结构化数据：WebSite + Person */
export function siteJsonLd(config: BlogConfig) {
  const base = siteBase(config)
  const sameAs = config.social
    .map((s) => s.url)
    .filter((u) => /^https?:\/\//.test(u))

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${base}/#website`,
        url: `${base}/`,
        name: config.site.title,
        description: config.site.description,
        inLanguage: config.site.language,
        publisher: { '@id': `${base}/#person` },
      },
      {
        '@type': 'Person',
        '@id': `${base}/#person`,
        name: config.site.author,
        description: config.site.subtitle || config.site.description,
        url: `${base}/`,
        image: config.site.avatar ? absUrl(config.site.avatar, config) : undefined,
        sameAs: sameAs.length ? sameAs : undefined,
      },
    ],
  }
}

/** 文章页结构化数据：BlogPosting */
export function postJsonLd(
  config: BlogConfig,
  post: {
    slug: string
    title: string
    excerpt: string
    date: string
    updated?: string
    cover?: string
    tags: string[]
    categories: string[]
  }
) {
  const url = absUrl(`/posts/${post.slug}/`, config)
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    inLanguage: config.site.language,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    author: {
      '@type': 'Person',
      name: config.site.author,
      url: absUrl('/', config),
    },
    publisher: {
      '@type': 'Person',
      name: config.site.author,
      url: absUrl('/', config),
    },
    image: post.cover ? [absUrl(post.cover, config)] : undefined,
    keywords: [...post.tags, ...post.categories].join(', ') || undefined,
  }
}
