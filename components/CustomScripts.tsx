'use client'

import { useEffect, useState } from 'react'
import Script from 'next/script'
import type { CustomScript } from '@/lib/config'

export default function CustomScripts({ scripts }: { scripts?: CustomScript[] }) {
  // 首屏不渲染脚本：等 React 完成 hydration、首屏组件（如 ThemeProvider
  // 的 mounted 切换）提交之后再挂载，避免注入的 DOM 随后被首屏重渲染清掉。
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setReady(true)
  }, [])

  if (!ready || !scripts?.length) return null

  return (
    <>
      {scripts.map((item, index) => {
        const id = item.id ?? `custom-script-${index}`
        const common = {
          id,
          strategy: 'afterInteractive' as const,
          async: item.async,
          defer: item.defer,
          crossOrigin: item.crossOrigin,
          integrity: item.integrity,
          referrerPolicy: item.referrerPolicy as React.HTMLAttributeReferrerPolicy | undefined,
          ...(item.attributes ?? {}),
        }

        if (item.inline) {
          return (
            <Script key={id} {...common} type={item.module ? 'module' : undefined}>
              {item.inline}
            </Script>
          )
        }

        if (!item.src) return null

        return (
          <Script
            key={id}
            {...common}
            src={item.src}
            type={item.module ? 'module' : undefined}
          />
        )
      })}
    </>
  )
}
