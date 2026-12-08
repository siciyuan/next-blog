/**
 * 双渲染文案组件：同时输出中/英两份文本，由 html[data-locale] 的 CSS 规则
 * 只显示当前语言。这样服务端组件也能参与切换，且不存在水合不匹配问题。
 * 用法：<T zh="最新文章" en="Latest Posts" />
 */
export default function T({ zh, en }: { zh: string; en: string }) {
  return (
    <>
      <span className="i18n-zh">{zh}</span>
      <span className="i18n-en">{en}</span>
    </>
  )
}
