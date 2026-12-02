export const SOURCE_ORDER = [
  'LinkedIn',
  'Naukri',
  'Referral',
  'Careers page',
  'Other',
]

export function hostOf(url) {
  if (!url) return ''
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, '')
  } catch {
    return ''
  }
}

const HOST_SOURCES = [
  ['linkedin.com', 'LinkedIn'],
  ['naukri.com', 'Naukri'],
]

export function detectSourceFromUrl(url) {
  const host = hostOf(url)
  if (!host) return null
  const match = HOST_SOURCES.find(
    ([domain]) => host === domain || host.endsWith(`.${domain}`),
  )
  return match ? match[1] : null
}

export function sourceIconName(source) {
  switch (source) {
    case 'LinkedIn':
      return 'linkedin'
    case 'Naukri':
      return 'naukri'
    case 'Careers page':
      return 'globe'
    case 'Referral':
      return 'users'
    default:
      return 'link'
  }
}

export function linkLabel(source) {
  if (!source || source === 'Other' || source === 'Referral') {
    return 'Open job posting'
  }
  return `Open ${source} posting`
}

export const SOURCE_TONE = {
  LinkedIn: 'text-sky-600 hover:text-sky-700 dark:text-sky-400',
  Naukri: 'text-indigo-600 hover:text-indigo-700 dark:text-indigo-400',
  'Careers page': 'text-emerald-600 hover:text-emerald-700 dark:text-emerald-400',
  Referral: 'text-violet-600 hover:text-violet-700 dark:text-violet-400',
  Other: 'text-slate-500 hover:text-slate-700 dark:text-slate-400',
}
