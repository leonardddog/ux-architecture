import type { IWuIcons } from '@npm-questionpro/wick-ui-lib'

export type ReelSource = 'response' | 'upload'
export type ReelSentiment = 'positive' | 'neutral' | 'negative'
export type ReelSort = 'recent' | 'duration' | 'engagement'

export type ReelSourceFilter = 'all' | ReelSource
export type ReelSentimentFilter = 'all' | ReelSentiment

export interface DiaryReel {
  id: string
  title: string
  participantName: string
  createdAt: string
  duration: string
  durationSeconds: number
  source: ReelSource
  quest?: string
  task?: string
  taskIcon?: IWuIcons
  theme: string
  sentiment: ReelSentiment
  caption: string
  transcript: string[]
  keywords: string[]
  poster: string
  video: string
  watchPercent: number
  retentionScore: number
  isNew?: boolean
}

export interface ReelFilters {
  query: string
  source: ReelSourceFilter
  sentiment: ReelSentimentFilter
  theme: string
  sort: ReelSort
}

export interface ReelStats {
  clipCount: number
  participantCount: number
  watchMinutes: number
  positiveShare: number
  newCount: number
}

export interface ReelSentimentCount {
  sentiment: ReelSentiment
  count: number
  percent: number
}

export interface ReelThemeCount {
  theme: string
  count: number
}

export interface ReelActivityPoint {
  label: string
  clips: number
}

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR
const NOW = Date.now()

function ago(offset: number): string {
  return new Date(NOW - offset).toISOString()
}

export const REELS: DiaryReel[] = [
  {
    id: 'morning-reset',
    title: 'Morning reset in 60 seconds',
    participantName: 'Maya Rodriguez',
    createdAt: ago(3 * HOUR),
    duration: '0:42',
    durationSeconds: 42,
    source: 'response',
    quest: 'Q2: Weekend routines',
    task: 'Morning routine',
    taskIcon: 'wm-schedule',
    theme: 'Routine & rituals',
    sentiment: 'positive',
    caption:
      'A quick walkthrough of the coffee, stretching, and planning routine that makes the rest of the day feel calmer.',
    transcript: [
      '0:04 — I start with coffee and ten minutes of stretching before checking messages.',
      '0:18 — The notebook step is the one thing I never skip anymore.',
      '0:31 — By the time I leave the kitchen, I already know my top priority.',
    ],
    keywords: ['morning', 'routine', 'coffee', 'planning', 'calm'],
    poster: '/diaries/screen-recording.png',
    video: '/reels/morning-reset.mp4',
    watchPercent: 92,
    retentionScore: 88,
    isNew: true,
  },
  {
    id: 'desk-tour-before-standup',
    title: 'Desk tour before standup',
    participantName: 'Daniel Okafor',
    createdAt: ago(7 * HOUR),
    duration: '0:58',
    durationSeconds: 58,
    source: 'response',
    quest: 'Q2: Weekend routines',
    task: 'Work setup',
    taskIcon: 'wm-home-work',
    theme: 'Work setup',
    sentiment: 'neutral',
    caption:
      'Shows the compact home office setup, including the monitor arm and the cable management trick that changed the room.',
    transcript: [
      '0:06 — This is the whole setup: one monitor, one lamp, and a shelf for everything else.',
      '0:27 — The cable tray made the biggest difference for focus.',
      '0:46 — I still wish there was more natural light near the desk.',
    ],
    keywords: ['desk', 'home office', 'setup', 'monitor', 'focus'],
    poster: '/diaries/office-rentals.png',
    video: '/reels/desk-tour-before-standup.mp4',
    watchPercent: 76,
    retentionScore: 71,
  },
  {
    id: 'prototype-first-look',
    title: 'First look at the new prototype',
    participantName: 'Priya Nair',
    createdAt: ago(26 * HOUR),
    duration: '1:12',
    durationSeconds: 72,
    source: 'upload',
    theme: 'Product feedback',
    sentiment: 'positive',
    caption:
      'Unscripted reaction to the new navigation pattern, with a clear callout for the label that felt confusing.',
    transcript: [
      '0:05 — The first screen feels much cleaner than the old version.',
      '0:34 — I almost missed the secondary action because the labels are too similar.',
      '0:58 — Overall it feels faster, even before I know why.',
    ],
    keywords: ['prototype', 'navigation', 'feedback', 'usability', 'labels'],
    poster: '/diaries/dashboard-mockup.png',
    video: '/reels/prototype-first-look.mp4',
    watchPercent: 84,
    retentionScore: 79,
    isNew: true,
  },
  {
    id: 'saturday-market-haul',
    title: 'Saturday market haul',
    participantName: 'Tom Becker',
    createdAt: ago(30 * HOUR),
    duration: '0:47',
    durationSeconds: 47,
    source: 'response',
    quest: 'Q1: Vacations 2026',
    task: 'Travel photojournal',
    taskIcon: 'wm-card-travel',
    theme: 'Travel stories',
    sentiment: 'positive',
    caption:
      'A short clip from the weekend market stop that became the favorite part of the trip.',
    transcript: [
      '0:03 — The market was already busy by 9am, but it was worth it.',
      '0:19 — The bread stall line moved fast if you know where to stand.',
      '0:36 — I bought too much cheese and zero regrets.',
    ],
    keywords: ['market', 'travel', 'food', 'weekend', 'photos'],
    poster: '/diaries/holidays-2026.png',
    video: '/reels/saturday-market-haul.mp4',
    watchPercent: 88,
    retentionScore: 84,
  },
  {
    id: 'phone-free-evening',
    title: 'Phone-free evening experiment',
    participantName: 'Aisha Khan',
    createdAt: ago(2 * DAY),
    duration: '1:04',
    durationSeconds: 64,
    source: 'response',
    quest: 'Q2: Weekend routines',
    task: 'Evening wind-down',
    taskIcon: 'wm-menu-book',
    theme: 'Wellness',
    sentiment: 'neutral',
    caption:
      'Participant documents the first night without screens after dinner and what replaced scrolling.',
    transcript: [
      '0:07 — I put the phone in the kitchen at 8pm and did not miss it for an hour.',
      '0:29 — Reading felt slower at first, then strangely satisfying.',
      '0:52 — The hard part was not the phone — it was the habit of reaching for it.',
    ],
    keywords: ['evening', 'phone', 'reading', 'sleep', 'routine'],
    poster: '/diaries/design-patterns.png',
    video: '/reels/phone-free-evening.mp4',
    watchPercent: 69,
    retentionScore: 64,
  },
  {
    id: 'onboarding-stuck-point',
    title: 'Where onboarding gets confusing',
    participantName: 'Lucas Ferreira',
    createdAt: ago(3 * DAY),
    duration: '1:21',
    durationSeconds: 81,
    source: 'response',
    quest: 'Q4: First-run experience',
    task: 'Onboarding walkthrough',
    taskIcon: 'wm-smart-display',
    theme: 'Onboarding',
    sentiment: 'negative',
    caption:
      'A screen-and-voice walkthrough of the exact step where new users hesitate before inviting teammates.',
    transcript: [
      '0:08 — This is where I paused. I was not sure if the invite step was required.',
      '0:37 — The button says continue, but the page asks for more setup.',
      '0:66 — If the skip option were clearer, I would have kept moving.',
    ],
    keywords: ['onboarding', 'invite', 'confusion', 'setup', 'skip'],
    poster: '/diaries/onboarding-walkthrough.png',
    video: '/reels/onboarding-stuck-point.mp4',
    watchPercent: 95,
    retentionScore: 91,
    isNew: true,
  },
  {
    id: 'passwordless-login-test',
    title: 'Passwordless login test',
    participantName: 'Sarah Chen',
    createdAt: ago(4 * DAY),
    duration: '0:39',
    durationSeconds: 39,
    source: 'upload',
    theme: 'Product feedback',
    sentiment: 'neutral',
    caption:
      'Direct upload showing the new sign-in flow on mobile, including the fallback path when the code email is delayed.',
    transcript: [
      '0:04 — The code screen is much faster than typing a password.',
      '0:18 — I wish the resend timer were easier to see.',
      '0:31 — Once I got in, the dashboard loaded immediately.',
    ],
    keywords: ['login', 'passwordless', 'mobile', 'email', 'access'],
    poster: '/diaries/login-redesign.png',
    video: '/reels/passwordless-login-test.mp4',
    watchPercent: 73,
    retentionScore: 68,
  },
  {
    id: 'design-system-reaction',
    title: 'Design system reaction',
    participantName: 'Ben Carter',
    createdAt: ago(5 * DAY),
    duration: '0:51',
    durationSeconds: 51,
    source: 'upload',
    theme: 'Design critique',
    sentiment: 'negative',
    caption:
      'Participant reacts to inconsistent button labels and spacing across the new component library.',
    transcript: [
      '0:05 — The new components look polished, but the labels are not consistent.',
      '0:23 — Save, Submit, and Confirm all mean slightly different things here.',
      '0:44 — A shared verb list would remove a lot of guesswork.',
    ],
    keywords: ['design system', 'components', 'labels', 'consistency', 'ux'],
    poster: '/diaries/design-patterns.png',
    video: '/reels/design-system-reaction.mp4',
    watchPercent: 81,
    retentionScore: 77,
  },
  {
    id: 'dashboard-first-look',
    title: 'Dashboard first impression',
    participantName: 'Elena Petrova',
    createdAt: ago(6 * DAY),
    duration: '0:36',
    durationSeconds: 36,
    source: 'response',
    quest: 'Q4: First-run experience',
    task: 'Dashboard review',
    taskIcon: 'wm-dashboard',
    theme: 'Product feedback',
    sentiment: 'positive',
    caption:
      'First reaction to the reorganized dashboard and the new empty-state guidance.',
    transcript: [
      '0:03 — The dashboard now answers the first question before I have to search.',
      '0:17 — The empty states are doing a lot of work.',
      '0:29 — I would still hide the advanced metrics by default.',
    ],
    keywords: ['dashboard', 'empty state', 'metrics', 'first impression'],
    poster: '/diaries/marketing-research.png',
    video: '/reels/dashboard-first-look.mp4',
    watchPercent: 86,
    retentionScore: 82,
  },
  {
    id: 'beach-morning-vlog',
    title: 'Beach morning before checkout',
    participantName: 'Nathan Lopez',
    createdAt: ago(8 * DAY),
    duration: '1:09',
    durationSeconds: 69,
    source: 'response',
    quest: 'Q1: Vacations 2026',
    task: 'Travel photojournal',
    taskIcon: 'wm-card-travel',
    theme: 'Travel stories',
    sentiment: 'positive',
    caption:
      'A candid clip from the last morning of the trip, focused on the quiet routine before a travel day.',
    transcript: [
      '0:04 — Nobody was awake yet, which made the whole beach feel private.',
      '0:26 — We packed the night before and still forgot sunscreen.',
      '0:48 — This was the moment I wish every vacation had more of.',
    ],
    keywords: ['beach', 'vacation', 'morning', 'travel', 'routine'],
    poster: '/diaries/summer-consumer-behavior.png',
    video: '/reels/beach-morning-vlog.mp4',
    watchPercent: 90,
    retentionScore: 86,
  },
  {
    id: 'campaign-concept-feedback',
    title: 'Campaign concept feedback',
    participantName: 'Grace Lee',
    createdAt: ago(9 * DAY),
    duration: '0:44',
    durationSeconds: 44,
    source: 'upload',
    theme: 'Campaign feedback',
    sentiment: 'neutral',
    caption:
      'Direct upload reacting to two campaign directions and explaining which audience each one fits best.',
    transcript: [
      '0:05 — The first concept feels broad; the second one is much sharper.',
      '0:22 — I would test the sharper version with returning customers first.',
      '0:36 — The tagline is memorable, but the visual needs a clearer hero.',
    ],
    keywords: ['campaign', 'creative', 'audience', 'tagline', 'feedback'],
    poster: '/diaries/customer-testimonial.png',
    video: '/reels/campaign-concept-feedback.mp4',
    watchPercent: 67,
    retentionScore: 61,
  },
]

export const REEL_SOURCE_OPTIONS: { value: ReelSourceFilter; label: string }[] = [
  { value: 'all', label: 'All sources' },
  { value: 'response', label: 'Saved responses' },
  { value: 'upload', label: 'Direct uploads' },
]

export const REEL_SENTIMENT_OPTIONS: {
  value: ReelSentimentFilter
  label: string
}[] = [
  { value: 'all', label: 'All sentiment' },
  { value: 'positive', label: 'Positive' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'negative', label: 'Negative' },
]

export const REEL_SORT_OPTIONS: { value: ReelSort; label: string }[] = [
  { value: 'recent', label: 'Most recent' },
  { value: 'duration', label: 'Longest' },
  { value: 'engagement', label: 'Most watched' },
]

export const DEFAULT_REEL_FILTERS: ReelFilters = {
  query: '',
  source: 'all',
  sentiment: 'all',
  theme: 'all',
  sort: 'recent',
}

export function getReelThemeOptions(reels: DiaryReel[]): string[] {
  return [...new Set(reels.map((reel) => reel.theme))].sort((a, b) =>
    a.localeCompare(b),
  )
}

export function filterReels(
  reels: DiaryReel[],
  filters: ReelFilters,
): DiaryReel[] {
  const query = filters.query.trim().toLowerCase()

  const filtered = reels.filter((reel) => {
    if (filters.source !== 'all' && reel.source !== filters.source) {
      return false
    }

    if (filters.sentiment !== 'all' && reel.sentiment !== filters.sentiment) {
      return false
    }

    if (filters.theme !== 'all' && reel.theme !== filters.theme) {
      return false
    }

    if (!query) {
      return true
    }

    return [
      reel.title,
      reel.participantName,
      reel.theme,
      reel.caption,
      reel.quest ?? '',
      reel.task ?? '',
      ...reel.keywords,
      ...reel.transcript,
    ]
      .join(' ')
      .toLowerCase()
      .includes(query)
  })

  return [...filtered].sort((a, b) => {
    if (filters.sort === 'duration') {
      return b.durationSeconds - a.durationSeconds
    }

    if (filters.sort === 'engagement') {
      return b.watchPercent - a.watchPercent
    }

    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })
}

export function getReelStats(reels: DiaryReel[]): ReelStats {
  const participants = new Set(reels.map((reel) => reel.participantName))
  const watchSeconds = reels.reduce(
    (total, reel) => total + reel.durationSeconds * (reel.watchPercent / 100),
    0,
  )
  const positiveCount = reels.filter(
    (reel) => reel.sentiment === 'positive',
  ).length

  return {
    clipCount: reels.length,
    participantCount: participants.size,
    watchMinutes: Math.round(watchSeconds / 60),
    positiveShare:
      reels.length === 0 ? 0 : Math.round((positiveCount / reels.length) * 100),
    newCount: reels.filter((reel) => reel.isNew).length,
  }
}

export function getReelSentimentCounts(
  reels: DiaryReel[],
): ReelSentimentCount[] {
  const sentiments: ReelSentiment[] = ['positive', 'neutral', 'negative']
  const total = reels.length

  if (total === 0) {
    return sentiments.map((sentiment) => ({
      sentiment,
      count: 0,
      percent: 0,
    }))
  }

  let remainingPercent = 100

  return sentiments.map((sentiment, index) => {
    const count = reels.filter((reel) => reel.sentiment === sentiment).length
    const percent =
      index === sentiments.length - 1
        ? remainingPercent
        : Math.round((count / total) * 100)

    remainingPercent -= percent

    return {
      sentiment,
      count,
      percent,
    }
  })
}

export function getReelThemeCounts(reels: DiaryReel[]): ReelThemeCount[] {
  const counts = new Map<string, number>()

  reels.forEach((reel) => {
    counts.set(reel.theme, (counts.get(reel.theme) ?? 0) + 1)
  })

  return [...counts.entries()]
    .map(([theme, count]) => ({ theme, count }))
    .sort((a, b) => b.count - a.count || a.theme.localeCompare(b.theme))
}

export function getReelActivity(reels: DiaryReel[]): ReelActivityPoint[] {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))
    return {
      date,
      label: date.toLocaleDateString('en-US', { weekday: 'short' }),
    }
  })

  return days.map(({ date, label }) => ({
    label,
    clips: reels.filter((reel) => {
      const createdAt = new Date(reel.createdAt)
      return (
        createdAt.getFullYear() === date.getFullYear() &&
        createdAt.getMonth() === date.getMonth() &&
        createdAt.getDate() === date.getDate()
      )
    }).length,
  }))
}

export function formatReelTime(isoDate: string): string {
  const date = new Date(isoDate)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const minutes = Math.max(1, Math.round((Date.now() - date.getTime()) / 60_000))

  if (minutes < 60) {
    return minutes === 1 ? '1 minute ago' : `${minutes} minutes ago`
  }

  const hours = Math.round(minutes / 60)

  if (hours < 24) {
    return hours === 1 ? '1 hour ago' : `${hours} hours ago`
  }

  const days = Math.round(hours / 24)

  if (days === 1) {
    return 'Yesterday'
  }

  if (days < 7) {
    return `${days} days ago`
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}
