'use client'

import Script from 'next/script'
import type { CustomScript } from '@/lib/config'

export default function CustomScripts({ scripts }: { scripts?: CustomScript[] }) {
  if (!scripts?.length) return null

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
