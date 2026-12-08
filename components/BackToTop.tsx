'use client'

import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { useLocale } from './useLocale'

export default function BackToTop() {
  const [visible, setVisible] = useState(false)
  const { locale } = useLocale()

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 400)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  if (!visible) return null

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-8 right-8 p-3 rounded-full bg-[var(--primary-color)] text-white shadow-lg hover:opacity-90 transition-opacity z-50"
      aria-label={locale === 'zh' ? '回到顶部' : 'Back to top'}
      title={locale === 'zh' ? '回到顶部' : 'Back to top'}
    >
      <ArrowUp size={20} />
    </button>
  )
}
