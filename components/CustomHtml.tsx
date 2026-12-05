import type { CustomHtmlBlock } from '@/lib/config'

export default function CustomHtml({
  blocks,
  position,
}: {
  blocks?: CustomHtmlBlock[]
  position: 'bodyStart' | 'bodyEnd'
}) {
  const matched = blocks?.filter((block) => (block.position ?? 'bodyEnd') === position)
  if (!matched?.length) return null

  return (
    <>
      {matched.map((block, index) => (
        <div key={index} dangerouslySetInnerHTML={{ __html: block.content }} />
      ))}
    </>
  )
}
