export const STATUSES = [
  {
    id: 'wishlist',
    label: 'Wishlist',
    accent: 'border-l-slate-400',
    dot: 'bg-slate-400',
    ring: 'ring-slate-300 dark:ring-slate-600',
  },
  {
    id: 'applied',
    label: 'Applied',
    accent: 'border-l-blue-500',
    dot: 'bg-blue-500',
    ring: 'ring-blue-300 dark:ring-blue-700',
  },
  {
    id: 'followup',
    label: 'Follow-up',
    accent: 'border-l-amber-500',
    dot: 'bg-amber-500',
    ring: 'ring-amber-300 dark:ring-amber-700',
  },
  {
    id: 'interview',
    label: 'Interview',
    accent: 'border-l-violet-500',
    dot: 'bg-violet-500',
    ring: 'ring-violet-300 dark:ring-violet-700',
  },
  {
    id: 'offer',
    label: 'Offer',
    accent: 'border-l-emerald-500',
    dot: 'bg-emerald-500',
    ring: 'ring-emerald-300 dark:ring-emerald-700',
  },
  {
    id: 'rejected',
    label: 'Rejected',
    accent: 'border-l-rose-400',
    dot: 'bg-rose-400',
    ring: 'ring-rose-300 dark:ring-rose-700',
    muted: true,
  },
]

export const STATUS_IDS = STATUSES.map((s) => s.id)

export const STATUS_LABELS = Object.fromEntries(
  STATUSES.map((s) => [s.id, s.label]),
)

export const SOURCES = [
  'LinkedIn',
  'Naukri',
  'Referral',
  'Careers page',
  'Other',
]

export const DEFAULT_RESUMES = ['SDET_Resume_v2', 'QA_Lead_Resume']
