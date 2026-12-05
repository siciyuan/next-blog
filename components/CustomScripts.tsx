'use client'

import { useEffect } from 'react'
import type { CustomScript } from '@/lib/config'

export default function CustomScripts({ scripts }: { scripts?: CustomScript[] }) {
  const key = JSON.stringify(scripts ?? [])

  useEffect(() => {
    if (!scripts?.length) return

    const added: HTMLScriptElement[] = []

    for (const item of scripts) {
      if (item.id && document.getElementById(item.id)) continue
      if (!item.src && !item.inline) continue

      const s = document.createElement('script')
      if (item.id) s.id = item.id
      if (item.src) s.src = item.src
      if (item.inline) s.textContent = item.inline
      if (item.async) s.async = true
      if (item.defer) s.defer = true
      if (item.module) s.type = 'module'
      if (item.crossOrigin) s.crossOrigin = item.crossOrigin
      if (item.integrity) s.integrity = item.integrity
      if (item.referrerPolicy) s.referrerPolicy = item.referrerPolicy
      if (item.attributes) {
        for (const [attr, value] of Object.entries(item.attributes)) {
          s.setAttribute(attr, value)
        }
      }

      document.body.appendChild(s)
      added.push(s)
    }

    return () => {
      for (const node of added) node.remove()
    }
    // 仅在脚本配置真正变化时才重新注入
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return null
}
