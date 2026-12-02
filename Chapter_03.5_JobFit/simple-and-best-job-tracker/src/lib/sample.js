import { addDays, toDateISO } from './dates'
import { STATUS_IDS } from '../constants'

export function createJobModel(overrides = {}) {
  const now = new Date().toISOString()
  const today = toDateISO()
  return {
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    company: '',
    title: '',
    jobUrl: '',
    resume: '',
    appliedDate: '',
    source: 'LinkedIn',
    followUpDate: '',
    salaryRange: '',
    notes: '',
    status: 'wishlist',
    order: 0,
    statusHistory: [{ status: 'wishlist', at: now }],
    isSample: false,
    ...overrides,
  }
}

export function historyFor(status, todayISO) {
  const path = []
  const sequence = ['wishlist', 'applied', 'followup', 'interview', 'offer']
  if (status === 'rejected') {
    path.push(['wishlist', 40], ['applied', 35], ['interview', 30], ['rejected', 2])
    return path.map(([s, ago]) => ({ status: s, at: atMidday(todayISO, ago) }))
  }
  const idx = sequence.indexOf(status)
  if (idx < 0) return [{ status: 'wishlist', at: atMidday(todayISO, 0) }]
  const steps = sequence.slice(0, idx + 1)
  let ago = steps.length * 4
  for (const s of steps) {
    path.push({ status: s, at: atMidday(todayISO, ago) })
    ago = Math.max(0, ago - 4)
  }
  return path
}

function atMidday(todayISO, daysAgo) {
  const base = new Date(`${todayISO}T12:00:00`)
  base.setDate(base.getDate() - daysAgo)
  return base.toISOString()
}

function sampleUrlFor(source, n) {
  const id = String(n).padStart(10, '0')
  switch (source) {
    case 'Naukri':
      return `https://www.naukri.com/job-listings-sample-${id}`
    case 'Careers page':
      return `https://careers.example.com/jobs/${id}`
    case 'Referral':
      return `https://jobs.example.com/referral/${id}`
    case 'Other':
      return `https://jobs.example.com/posting/${id}`
    default:
      return `https://www.linkedin.com/jobs/view/${id}`
  }
}

const rows = [
  ['wishlist', 'Nimbus Labs', 'Senior SDET', 'SDET_Resume_v2', '₹30-38 LPA', null, 'LinkedIn', 'Ask for a referral first', 1],
  ['wishlist', 'Orbit Pay', 'QA Automation Lead', 'QA_Lead_Resume', '$140-165K', null, 'LinkedIn', 'Remote, fintech', 2],
  ['applied', 'Zephyr Cloud', 'SDET', 'SDET_Resume_v2', '₹22-28 LPA', 2, 'Naukri', '', 1],
  ['applied', 'BlueKite Systems', 'QA Engineer', 'QA_Lead_Resume', '₹18-24 LPA', 6, 'Careers page', 'Applied via careers page', 2],
  ['applied', 'Pixel Forge', 'Test Automation Engineer', 'SDET_Resume_v2', '', 16, 'Other', 'No LinkedIn link (shows the Stale hint)', 3],
  ['followup', 'Acme Robotics', 'Senior QA Engineer', 'QA_Lead_Resume', '₹28-34 LPA', 14, 'Referral', 'Referral: Priya. Followed up on day 10.', 1],
  ['followup', 'Lumen Health', 'SDET II', 'SDET_Resume_v2', '$120-145K', 21, 'LinkedIn', 'Emailed recruiter Arjun, awaiting reply', 2],
  ['interview', 'Quantum Retail', 'Senior Lead – Quality Engineering & Test Automation (Platform)', 'QA_Lead_Resume', '₹35-42 LPA', 25, 'Referral', 'Round 2 of 4: test strategy', 1],
  ['interview', 'Fathom Analytics', 'Senior SDET', 'SDET_Resume_v2', '$150-180K', 18, 'LinkedIn', 'Machine coding round on Friday', 2],
  ['interview', 'Granite Bank', 'Test Architect', 'QA_Lead_Resume', '₹45-55 LPA', 32, 'Naukri', 'Final HR round scheduled', 3],
  ['offer', 'Helix Mobility', 'QA Manager', 'QA_Lead_Resume', '₹40-48 LPA', 40, 'Referral', 'Negotiating joining date', 1],
  ['rejected', 'Vertex Games', 'SDET', 'SDET_Resume_v2', '₹20-26 LPA', 35, 'Naukri', 'Feedback: needs deeper API testing', 1],
  ['rejected', 'Northwind Logistics', 'QA Lead', 'QA_Lead_Resume', '', 28, 'Careers page', 'Position closed', 2],
]

export function buildSampleJobs(todayISO = toDateISO()) {
  let counter = 1
  return rows.map((row, index) => {
    const [status, company, title, resume, salaryRange, days, source, notes, order] = row
    const appliedDate = days == null ? '' : addDays(todayISO, -days)
    let followUpDate = ''
    if (company === 'Acme Robotics') followUpDate = addDays(todayISO, -2)
    else if (company === 'Lumen Health') followUpDate = todayISO
    else if (company === 'BlueKite Systems') followUpDate = addDays(todayISO, 3)
    else if (company === 'Zephyr Cloud' && appliedDate) followUpDate = addDays(appliedDate, 7)
    const createdAgo = days == null ? 20 : days
    const createdAt = atMidday(todayISO, createdAgo)
    const jobUrl =
      company === 'Pixel Forge' ? '' : sampleUrlFor(source, counter++)
    return {
      id: `sample-${index + 1}-${status}`,
      createdAt,
      updatedAt: createdAt,
      company,
      title,
      jobUrl,
      resume,
      appliedDate,
      source,
      followUpDate,
      salaryRange,
      notes,
      status,
      order,
      statusHistory: historyFor(status, todayISO),
      isSample: true,
    }
  })
}

export const SAMPLE_COUNT = rows.length
export { STATUS_IDS }
