'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Eye, Users } from 'lucide-react'
import type { CounterConfig } from '@/lib/config'

const BUSUANZI_SRC = '//cdn.busuanzi.cc/busuanzi/3.6.9/busuanzi.min.js'
const VERCOUNT_SRC = 'https://events.vercount.one/js'

/* ---------------- 不蒜子（busuanzi） ---------------- */

declare global {
  interface Window {
    __bszLoaded?: boolean
    __bszPath?: string
    __bszTimer?: ReturnType<typeof setTimeout>
    __vercountLoaded?: boolean
    __vercountPath?: string
    __vercountTimer?: ReturnType<typeof setTimeout>
  }
}

/**
 * 加载 / 重新执行不蒜子脚本。
 * - 首次：插入 <script>，加载完成后它会自动填充页面上的固定 id span
 * - SPA 客户端导航：重新执行一次脚本，让它按【当前 URL】上报并填充新页面的
 *   span（同一路由不重复执行，避免 StrictMode / 重复挂载导致双计数）
 */
function runBusuanzi() {
  if (typeof document === 'undefined') return
  const path = window.location.pathname

  if (!window.__bszLoaded) {
    if (document.querySelector('script[data-bsz]')) return
    const s = document.createElement('script')
    s.src = BUSUANZI_SRC
    s.defer = true
    s.dataset.bsz = '1'
    s.onload = () => {
      window.__bszLoaded = true
      window.__bszPath = path
    }
    // 统计服务不可用时静默失败，页面上保留占位符
    s.onerror = () => {}
    document.head.appendChild(s)
    return
  }

  if (window.__bszPath === path) return
  window.__bszPath = path
  if (window.__bszTimer) clearTimeout(window.__bszTimer)
  // 去抖：等客户端导航的 DOM 更新完再执行，确保新 span 已在文档里
  window.__bszTimer = setTimeout(() => {
    const s = document.createElement('script')
    s.src = BUSUANZI_SRC
    s.dataset.bszRerun = String(Date.now())
    document.head.appendChild(s)
    s.onload = () => s.remove()
  }, 300)
}

/* ---------------- Vercount ---------------- */

/**
 * 加载 / 重新执行 Vercount 脚本（https://www.vercount.one/）。
 * 官方脚本：<script defer src="https://events.vercount.one/js"></script>
 * 它会填充页面上固定 id 的 span：
 *   - vercount_value_site_pv / vercount_value_site_uv（站点级，页脚）
 *   - vercount_value_page_pv（单页 PV，文章页 meta）
 * 与不蒜子一样，SPA 客户端导航后需要按【当前 URL】重新执行一次，
 * page_pv 才会更新到新页面；同一路由不重复执行。
 */
function runVercount() {
  if (typeof document === 'undefined') return
  const path = window.location.pathname

  if (!window.__vercountLoaded) {
    if (document.querySelector('script[data-vercount]')) return
    const s = document.createElement('script')
    s.src = VERCOUNT_SRC
    s.defer = true
    s.dataset.vercount = '1'
    s.onload = () => {
      window.__vercountLoaded = true
      window.__vercountPath = path
    }
    // 统计服务不可用时静默失败，页面上保留占位符
    s.onerror = () => {
      s.remove()
    }
    document.head.appendChild(s)
    return
  }

  if (window.__vercountPath === path) return
  window.__vercountPath = path
  if (window.__vercountTimer) clearTimeout(window.__vercountTimer)
  // 去抖：等客户端导航的 DOM 更新完再执行，确保新 span 已在文档里
  window.__vercountTimer = setTimeout(() => {
    const s = document.createElement('script')
    s.src = VERCOUNT_SRC
    s.dataset.vercountRerun = String(Date.now())
    document.head.appendChild(s)
    s.onload = () => s.remove()
  }, 300)
}

/* ---------------- saobby ---------------- */

/** 宽松解析 saobby 返回：在任意层级找「访问量 / IP 数」字段（字段名各版本不统一） */
function parseSaobby(json: unknown): { pv?: number; uv?: number } {
  const pvKeys = /pv|visit|view|count|hits|times/i
  const uvKeys = /uv|ip|unique|visitor/i
  let pv: number | undefined
  let uv: number | undefined
  const walk = (v: unknown, key?: string) => {
    if (v == null) return
    if (typeof v === 'number' && key) {
      if (pv === undefined && pvKeys.test(key)) pv = v
      else if (uv === undefined && uvKeys.test(key)) uv = v
      return
    }
    if (typeof v === 'object') {
      for (const [k, val] of Object.entries(v as Record<string, unknown>)) walk(val, k)
    }
  }
  walk(json)
  return { pv, uv }
}

function useSaobby(id?: string) {
  const [data, setData] = useState<{ pv?: number; uv?: number }>({})
  useEffect(() => {
    if (!id) return
    let aborted = false
    // GET 即上报一次，返回当前累计访问量与 IP 数
    fetch(`https://w.saobby.com/api/visit/${encodeURIComponent(id)}`)
      .then((r) => r.json())
      .then((json) => {
        if (!aborted) setData(parseSaobby(json))
      })
      .catch(() => {})
    return () => {
      aborted = true
    }
  }, [id])
  return data
}

/* ---------------- 页脚：站点级计数 ---------------- */

export function SiteCounter({ counter }: { counter: CounterConfig }) {
  const pathname = usePathname()
  const saobby = useSaobby(counter.provider === 'saobby' ? counter.saobbyId : undefined)

  useEffect(() => {
    if (counter.provider === 'busuanzi') runBusuanzi()
    else if (counter.provider === 'vercount') runVercount()
  }, [counter.provider, counter.enable, pathname])

  if (!counter.enable || (!counter.showSitePv && !counter.showSiteUv)) return null

  const fmt = (n?: number) => (typeof n === 'number' ? n.toLocaleString() : '—')

  const isVercount = counter.provider === 'vercount'
  const sitePvId = isVercount ? 'vercount_value_site_pv' : 'busuanzi_site_pv'
  const siteUvId = isVercount ? 'vercount_value_site_uv' : 'busuanzi_site_uv'
  const placeholder = isVercount ? 'Loading' : '-'

  return (
    <div className="site-counter">
      {counter.provider === 'saobby' ? (
        <>
          {counter.showSitePv && (
            <span className="counter-item">
              <Eye size={13} />
              <span><span className="i18n-zh">总访问</span><span className="i18n-en">Visits</span> </span>
              <span className="counter-num">{fmt(saobby.pv)}</span>
            </span>
          )}
          {counter.showSiteUv && (
            <span className="counter-item">
              <Users size={13} />
              <span><span className="i18n-zh">总访客</span><span className="i18n-en">Visitors</span> </span>
              <span className="counter-num">{fmt(saobby.uv)}</span>
            </span>
          )}
        </>
      ) : (
        <>
          {counter.showSitePv && (
            <span className="counter-item">
              <Eye size={13} />
              <span><span className="i18n-zh">总访问</span><span className="i18n-en">Visits</span> </span>
              <span id={sitePvId} className="counter-num">{placeholder}</span>
            </span>
          )}
          {counter.showSiteUv && (
            <span className="counter-item">
              <Users size={13} />
              <span><span className="i18n-zh">总访客</span><span className="i18n-en">Visitors</span> </span>
              <span id={siteUvId} className="counter-num">{placeholder}</span>
            </span>
          )}
        </>
      )}
    </div>
  )
}

/* ---------------- 文章页：本页阅读量（busuanzi / vercount 支持按页统计） ---------------- */

export function PageCounter({ counter }: { counter: CounterConfig }) {
  const pathname = usePathname()
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (counter.provider === 'busuanzi') runBusuanzi()
    else if (counter.provider === 'vercount') runVercount()
  }, [pathname, counter.provider])

  if (!counter.enable || !counter.showPagePv || counter.provider === 'saobby') return null

  const isVercount = counter.provider === 'vercount'
  const pagePvId = isVercount ? 'vercount_value_page_pv' : 'busuanzi_page_pv'
  const placeholder = isVercount ? 'Loading' : '-'

  return (
    <span className="post-meta-item">
      <Eye size={14} />
      <span>
        <span className="i18n-zh">本页访问</span><span className="i18n-en">Total Page View</span>{' '}
        <span ref={ref} id={pagePvId} className="counter-num">{placeholder}</span>
      </span>
    </span>
  )
}
