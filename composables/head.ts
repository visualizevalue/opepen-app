type HeadConfig = {
  title: string
  description?: string
  og?: string
  append?: string
  meta?: { name: string; content: string }[]
}

/*
 * Share tags are rendered straight after <title>, ahead of the inlined CSS.
 * By default they land last in <head>, some 60 KB into the page, and link
 * unfurlers that only read the top of a document never reach them.
 */
export const SHARE_TAG_PRIORITY = 11

const makeHead = ({
  title = 'Opepen Edition',
  description = 'Consensus is temporary.',
  og = '/og/intro.png',
  meta = [],
}: HeadConfig) => {
  const image = og.startsWith(`http`) ? og : 'https://' + useConfig('domain') + og

  return {
    title: title,
    meta: [
      { name: 'description', content: description, tagPriority: SHARE_TAG_PRIORITY },
      { property: 'og:title', content: title, tagPriority: SHARE_TAG_PRIORITY },
      { property: 'og:description', content: description, tagPriority: SHARE_TAG_PRIORITY },
      { property: 'og:image', content: image, tagPriority: SHARE_TAG_PRIORITY },
      { name: 'twitter:image', content: image, tagPriority: SHARE_TAG_PRIORITY },
      ...meta,
    ],
  }
}

export const useMetaData = (config: HeadConfig) => useHead(makeHead(config))
