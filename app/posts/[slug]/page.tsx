import { notFound } from 'next/navigation'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import {
  getAllPosts,
  getPostBySlug,
  getAllTags,
  getAllCategories,
} from '@/lib/posts'
import { getConfig } from '@/lib/config'
import MarkdownContent from '@/components/MarkdownContent'
import Toc from '@/components/Toc'
import IdleMount from '@/components/IdleMount'
import { PageCounter } from '@/components/Counter'
import { formatDate } from '@/lib/utils'
import { absUrl, ogLocale, postJsonLd } from '@/lib/seo'
import T from '@/components/T'

// 非首屏关键交互组件用 dynamic(ssr:false)：
// SSR 阶段不输出这些组件的 JS/DOM，首屏水合不会执行它们的 effect，
// 等到浏览器到了才懒加载包体 → 直接降低 TBT 和首屏包体。
// 同时组件本体做了 IO 惰性挂载（Comments / PostEffects），进一步延迟执行。
const BackToTop = dynamic(() => import('@/components/BackToTop'), {
  ssr: false,
  loading: () => null,
})
const PostEffects = dynamic(() => import('@/components/PostEffects'), {
  ssr: false,
  loading: () => null,
})
const Comments = dynamic(() => import('@/components/Comments'), {
  ssr: false,
  loading: () => null,
})
import {
  Calendar,
  Clock,
  Edit,
  Type,
  Hash,
  FolderOpen,
  ChevronsLeft,
  ChevronsRight,
  User,
  Shield,
} from 'lucide-react'

// 生成静态参数（可选）
export async function generateStaticParams() {
  const posts = await getAllPosts()
  return posts.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const post = await getPostBySlug(params.slug)
  const config = await getConfig()
  if (!post) return { title: 'Not Found' }
  const canonical = `/posts/${post.slug}/`
  const images = post.cover ? [{ url: absUrl(post.cover, config), alt: post.title }] : undefined
  return {
    title: post.title,
    description: post.excerpt,
    keywords: [...post.tags, ...post.categories],
    alternates: { canonical },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large' as const },
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      url: absUrl(canonical, config),
      siteName: config.site.title,
      locale: ogLocale(config.site.language),
      publishedTime: post.date,
      modifiedTime: post.updated || post.date,
      authors: [config.site.author],
      tags: [...post.tags, ...post.categories],
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images: post.cover ? [absUrl(post.cover, config)] : undefined,
    },
  }
}

// ============================================================
// Prev / Next 导航
// ============================================================
function PostNav({ prev, next }: { prev?: any; next?: any }) {
  return (
    <nav className="post-nav">
      <Link
        href={prev ? `/posts/${prev.slug}/` : '#'}
        className={`post-nav-card prev ${!prev ? 'pointer-events-none opacity-50' : ''}`}
        aria-disabled={!prev}
      >
        <div className="post-nav-label flex items-center gap-1 text-[var(--accent-color)]">
          <ChevronsLeft size={14} /> <T zh="上一篇" en="Previous" />
        </div>
        <div className="post-nav-title">{prev ? prev.title : <T zh="没有上一篇了" en="No previous post" />}</div>
      </Link>
      <Link
        href={next ? `/posts/${next.slug}/` : '#'}
        className={`post-nav-card next ${!next ? 'pointer-events-none opacity-50' : ''}`}
        aria-disabled={!next}
      >
        <div className="post-nav-label flex items-center gap-1 justify-end text-[var(--accent-color)]">
          <T zh="下一篇" en="Next" /> <ChevronsRight size={14} />
        </div>
        <div className="post-nav-title">{next ? next.title : <T zh="已经是最新一篇" en="This is the latest post" />}</div>
      </Link>
    </nav>
  )
}

export default async function PostPage({ params }: { params: { slug: string } }) {
  const post = await getPostBySlug(params.slug)
  if (!post) return notFound()
  const config = await getConfig()

  // 计算上一篇 / 下一篇
  const all = await getAllPosts()
  const idx = all.findIndex((p) => p.slug === post.slug)
  const prev = idx < all.length - 1 ? all[idx + 1] : undefined // 更旧的（发布时间更早）
  const next = idx > 0 ? all[idx - 1] : undefined // 更新的

  const { post: postConf, theme } = config

  return (
    <>
      {/* 文章结构化数据（BlogPosting），利于搜索引擎富结果 */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(postJsonLd(config, post)) }}
      />
      {/* 客户端增强：阅读进度条 + 代码复制按钮（空闲期挂载，不占 TBT 预算） */}
      <IdleMount fallback={null}>
        <PostEffects
          showProgress={theme.showReadingProgress}
          copyButton={config.post.showCopyButton}
          codeTheme={theme.codeTheme}
        />
      </IdleMount>

      <article className="relative">
        {/* 封面图 */}
        {theme.showPostCover && post.cover && (
          <div
            className={`mb-8 overflow-hidden border border-[var(--border-color)] card-radius-${theme.cardRadius} shadow-[var(--card-shadow)]`}
          >
            <img
              src={post.cover}
              alt={post.title}
              className="w-full h-72 sm:h-80 object-cover"
            />
          </div>
        )}

        {/* 标题 */}
        <header className="mb-8">
          <h1
            className="text-3xl sm:text-4xl font-bold mb-4 leading-tight"
            style={{ color: 'var(--heading-color)' }}
          >
            {post.title}
          </h1>

          {/* Meta 信息条 */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--muted-color)] border-y border-dashed border-[var(--border-light)] py-3">
            <span className="post-meta-item">
              <User size={14} />
              <span>{config.site.author}</span>
            </span>

            <span className="post-meta-item">
              <Calendar size={14} />
              <span>
                <T zh="发布于" en="Published" /> <time dateTime={post.date}>{formatDate(post.date)}</time>
              </span>
            </span>

            {postConf.showUpdated && post.updated && (
              <span className="post-meta-item">
                <Edit size={14} />
                <span>
                  <T zh="更新于" en="Updated" /> <time dateTime={post.updated}>{formatDate(post.updated)}</time>
                </span>
              </span>
            )}

            {postConf.showReadingTime && (
              <span className="post-meta-item">
                <Clock size={14} />
                <span>{post.readingTime} <T zh="分钟阅读" en="min read" /></span>
              </span>
            )}

            {postConf.showWordCount && (
              <span className="post-meta-item">
                <Type size={14} />
                <span>{post.wordCount.toLocaleString()} <T zh="字" en="words" /></span>
              </span>
            )}

            {/* 本页阅读量（不蒜子，可在 config.yml 关闭） */}
            <PageCounter counter={config.counter} />
          </div>

          {/* 分类 & 标签 */}
          {(post.tags.length > 0 || post.categories.length > 0) && (
            <div className="mt-5 flex flex-wrap gap-2">
              {post.categories.map((cat) => (
                <Link key={cat} href={`/category/${encodeURIComponent(cat)}/`}>
                  <span className="category-pill">
                    <FolderOpen size={11} /> {cat}
                  </span>
                </Link>
              ))}
              {post.tags.map((tag) => (
                <Link key={tag} href={`/tags/${encodeURIComponent(tag)}/`}>
                  <span className="tag-pill">
                    <Hash size={11} /> {tag}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </header>

        {/* 正文 + 目录 */}
        <div className="flex gap-8">
          <div className="flex-1 min-w-0">
            <MarkdownContent content={post.content} />

            {/* 版权声明 */}
            {postConf.showCopyright && postConf.copyrightText && (
              <div className="mt-10 p-4 border-l-4 rounded-r-lg bg-[color-mix(in_srgb,var(--accent-color)_8%,transparent)] border-[var(--accent-color)]">
                <div className="flex items-start gap-3">
                  <Shield size={18} className="mt-0.5 text-[var(--accent-color)] shrink-0" />
                  <div>
                    <div className="text-sm font-semibold mb-1" style={{ color: 'var(--accent-color)' }}>
                      <T zh="版权声明" en="Copyright Notice" />
                    </div>
                    <div className="text-sm text-[color-mix(in_srgb,var(--text-color)_85%,transparent)] leading-relaxed">
                      {postConf.copyrightText}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 上下篇 */}
            {postConf.showNav && <PostNav prev={prev} next={next} />}

            {/* 评论（按 config.comments 配置渲染；空闲期挂载脚本） */}
            <IdleMount fallback={null}>
              <Comments comments={config.comments} />
            </IdleMount>
          </div>

          {/* 目录 */}
          {theme.showToc && (
            <aside className="hidden xl:block shrink-0" style={{ width: 260 }}>
              <div className="sticky top-24">
                <Toc content={post.content} collapsed={theme.tocCollapsed} />
              </div>
            </aside>
          )}
        </div>

        {/* 回到顶部 */}
        {theme.showBackToTop && (
          <IdleMount fallback={null}>
            <BackToTop />
          </IdleMount>
        )}
      </article>
    </>
  )
}
