import type { IWuIcons } from '@npm-questionpro/wick-ui-lib'

export type QuoteOrigin = 'response' | 'video' | 'manual'
export type QuoteSentiment = 'positive' | 'neutral' | 'negative'
export type QuoteSort = 'recent' | 'used' | 'participant'

export type QuoteOriginFilter = 'all' | QuoteOrigin
export type QuoteSentimentFilter = 'all' | QuoteSentiment
export type QuoteCollectionFilter = 'all' | QuoteCollection

export const QUOTE_COLLECTIONS = [
  'Research bank',
  'Report candidates',
  'Follow-up',
] as const

export type QuoteCollection = (typeof QUOTE_COLLECTIONS)[number]

export interface DiaryQuote {
  id: string
  text: string
  participantName: string
  savedBy: string
  savedByRole: 'Admin' | 'Moderator'
  savedAt: string
  origin: QuoteOrigin
  provenance: string
  quest?: string
  task?: string
  taskIcon?: IWuIcons
  theme: string
  sentiment: QuoteSentiment
  collection: QuoteCollection
  keywords: string[]
  sourceReelId?: string
  reportUses: number
  pinned?: boolean
  isNew?: boolean
}

export interface QuoteFilters {
  query: string
  origin: QuoteOriginFilter
  sentiment: QuoteSentimentFilter
  theme: string
  collection: QuoteCollectionFilter
  sort: QuoteSort
}

export interface QuoteStats {
  quoteCount: number
  participantCount: number
  themeCount: number
  reportReadyCount: number
}

export interface QuoteSentimentCount {
  sentiment: QuoteSentiment
  count: number
  percent: number
}

export interface QuoteSignalCount {
  label: string
  count: number
}

export interface QuoteActivityPoint {
  label: string
  quotes: number
}

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR
const NOW = Date.now()

function ago(offset: number): string {
  return new Date(NOW - offset).toISOString()
}

export const QUOTES: DiaryQuote[] = [
  {
    id: 'family-first-travel',
    text: "I'm eager for experiences that include children, especially ones where they can actually participate instead of just tagging along.",
    participantName: 'Isabella Moreno',
    savedBy: 'Jordan Lee',
    savedByRole: 'Moderator',
    savedAt: ago(4 * HOUR),
    origin: 'response',
    provenance: 'Photo description',
    quest: 'Q1: Vacations 2026',
    task: 'Travel photojournal',
    taskIcon: 'wm-card-travel',
    theme: 'Family travel',
    sentiment: 'positive',
    collection: 'Research bank',
    keywords: ['children', 'family', 'inclusion', 'activities', 'travel'],
    reportUses: 3,
    pinned: true,
    isNew: true,
  },
  {
    id: 'onboarding-skip-confusion',
    text: 'If the skip option were clearer, I would have kept moving. Right now the invite step feels like a trap.',
    participantName: 'Lucas Ferreira',
    savedBy: 'Casey Morgan',
    savedByRole: 'Admin',
    savedAt: ago(9 * HOUR),
    origin: 'video',
    provenance: 'Video transcript',
    quest: 'Q4: First-run experience',
    task: 'Onboarding walkthrough',
    taskIcon: 'wm-smart-display',
    theme: 'Onboarding',
    sentiment: 'negative',
    collection: 'Follow-up',
    keywords: ['onboarding', 'skip', 'invite', 'confusion', 'setup'],
    sourceReelId: 'onboarding-stuck-point',
    reportUses: 1,
    isNew: true,
  },
  {
    id: 'faster-before-why',
    text: 'Overall it feels faster, even before I know why. That is a good sign for the new flow.',
    participantName: 'Priya Nair',
    savedBy: 'Jordan Lee',
    savedByRole: 'Moderator',
    savedAt: ago(1 * DAY),
    origin: 'video',
    provenance: 'Video transcript',
    quest: 'Q4: First-run experience',
    task: 'Prototype review',
    taskIcon: 'wm-smart-display',
    theme: 'Product feedback',
    sentiment: 'positive',
    collection: 'Report candidates',
    keywords: ['prototype', 'performance', 'first impression', 'navigation'],
    sourceReelId: 'prototype-first-look',
    reportUses: 2,
  },
  {
    id: 'slow-mornings-weekend',
    text: 'The best part of my weekend is not doing anything until 10am. Once I stop performing productivity, I actually enjoy the day more.',
    participantName: 'Maya Rodriguez',
    savedBy: 'Casey Morgan',
    savedByRole: 'Admin',
    savedAt: ago(1 * DAY),
    origin: 'response',
    provenance: 'Survey answer',
    quest: 'Q2: Weekend routines',
    task: 'Morning routine',
    taskIcon: 'wm-schedule',
    theme: 'Routine & rituals',
    sentiment: 'positive',
    collection: 'Research bank',
    keywords: ['weekend', 'morning', 'rest', 'routine', 'productivity'],
    reportUses: 1,
  },
  {
    id: 'beach-private-morning',
    text: 'Nobody was awake yet, which made the whole beach feel private. I wish every vacation had more of that.',
    participantName: 'Nathan Lopez',
    savedBy: 'Jordan Lee',
    savedByRole: 'Moderator',
    savedAt: ago(2 * DAY),
    origin: 'response',
    provenance: 'Photo caption',
    quest: 'Q1: Vacations 2026',
    task: 'Travel photojournal',
    taskIcon: 'wm-card-travel',
    theme: 'Travel stories',
    sentiment: 'positive',
    collection: 'Report candidates',
    keywords: ['beach', 'vacation', 'morning', 'quiet', 'travel'],
    reportUses: 2,
  },
  {
    id: 'phone-room-sleep',
    text: 'Putting my phone in another room sounds dramatic, but it is the only thing that has consistently helped me fall asleep.',
    participantName: 'Aisha Khan',
    savedBy: 'Casey Morgan',
    savedByRole: 'Admin',
    savedAt: ago(2 * DAY),
    origin: 'response',
    provenance: 'Survey answer',
    quest: 'Q2: Weekend routines',
    task: 'Evening wind-down',
    taskIcon: 'wm-menu-book',
    theme: 'Wellness',
    sentiment: 'positive',
    collection: 'Research bank',
    keywords: ['phone', 'sleep', 'evening', 'routine', 'wellness'],
    reportUses: 1,
  },
  {
    id: 'dashboard-empty-states',
    text: 'The dashboard now answers the first question before I have to search. The empty states are doing a lot of work.',
    participantName: 'Sofia Rossi',
    savedBy: 'Jordan Lee',
    savedByRole: 'Moderator',
    savedAt: ago(3 * DAY),
    origin: 'response',
    provenance: 'Survey answer',
    quest: 'Q4: First-run experience',
    task: 'Dashboard review',
    taskIcon: 'wm-dashboard',
    theme: 'Product feedback',
    sentiment: 'positive',
    collection: 'Report candidates',
    keywords: ['dashboard', 'empty state', 'first question', 'metrics'],
    reportUses: 3,
    pinned: true,
  },
  {
    id: 'quiet-trail-light',
    text: 'The light through the trees was unreal, and it made the whole trip feel slower in the best way.',
    participantName: 'Noah Jensen',
    savedBy: 'Casey Morgan',
    savedByRole: 'Admin',
    savedAt: ago(3 * DAY),
    origin: 'response',
    provenance: 'Photo description',
    quest: 'Q1: Vacations 2026',
    task: 'Travel photojournal',
    taskIcon: 'wm-card-travel',
    theme: 'Travel stories',
    sentiment: 'positive',
    collection: 'Research bank',
    keywords: ['trail', 'light', 'travel', 'vacation', 'nature'],
    reportUses: 1,
  },
  {
    id: 'market-line-secret',
    text: 'The bakery line looks impossible until you notice the side door. Ten seconds later, you have a cinnamon roll and no regrets.',
    participantName: 'Tom Becker',
    savedBy: 'Jordan Lee',
    savedByRole: 'Moderator',
    savedAt: ago(4 * DAY),
    origin: 'response',
    provenance: 'Photo description',
    quest: 'Q3: Summer food',
    task: 'Local favorites',
    taskIcon: 'wm-breakfast-dining',
    theme: 'Food & drink',
    sentiment: 'positive',
    collection: 'Research bank',
    keywords: ['bakery', 'line', 'cinnamon roll', 'local', 'food'],
    reportUses: 1,
  },
  {
    id: 'weekend-no-errands',
    text: 'My weekend starts with coffee and a long walk before anyone else is awake. It is the one routine I refuse to skip.',
    participantName: 'Daniel Okafor',
    savedBy: 'Casey Morgan',
    savedByRole: 'Admin',
    savedAt: ago(4 * DAY),
    origin: 'response',
    provenance: 'Survey answer',
    quest: 'Q2: Weekend routines',
    task: 'Morning routine',
    taskIcon: 'wm-schedule',
    theme: 'Routine & rituals',
    sentiment: 'neutral',
    collection: 'Research bank',
    keywords: ['weekend', 'coffee', 'walk', 'routine', 'morning'],
    reportUses: 1,
  },
  {
    id: 'labels-mean-different',
    text: 'Save, Submit, and Confirm all mean slightly different things here. Pick one verb and stick to it.',
    participantName: 'Ethan Wong',
    savedBy: 'Jordan Lee',
    savedByRole: 'Moderator',
    savedAt: ago(5 * DAY),
    origin: 'response',
    provenance: 'Survey answer',
    quest: 'Q4: First-run experience',
    task: 'Component review',
    taskIcon: 'wm-task-alt',
    theme: 'Design critique',
    sentiment: 'negative',
    collection: 'Follow-up',
    keywords: ['labels', 'buttons', 'consistency', 'design system', 'ux'],
    reportUses: 1,
  },
  {
    id: 'family-bailout-option',
    text: 'Travel with kids only works when the plan leaves room for naps, snacks, and a bailout option. I would book family-friendly stays first.',
    participantName: 'Fatima Al-Hassan',
    savedBy: 'Casey Morgan',
    savedByRole: 'Admin',
    savedAt: ago(5 * DAY),
    origin: 'response',
    provenance: 'Survey answer',
    quest: 'Q1: Vacations 2026',
    task: 'Vacation plans',
    taskIcon: 'wm-thumbs-up-down',
    theme: 'Family travel',
    sentiment: 'positive',
    collection: 'Report candidates',
    keywords: ['kids', 'family', 'travel', 'planning', 'flexibility'],
    reportUses: 2,
    isNew: true,
  },
  {
    id: 'campaign-sharp-version',
    text: 'The first concept feels broad; the second one is much sharper. I would test the sharper version with returning customers first.',
    participantName: 'Grace Adeyemi',
    savedBy: 'Jordan Lee',
    savedByRole: 'Moderator',
    savedAt: ago(6 * DAY),
    origin: 'manual',
    provenance: 'Moderator note',
    quest: 'Q5: Brand campaign',
    task: 'Creative review',
    taskIcon: 'wm-campaign',
    theme: 'Campaign feedback',
    sentiment: 'neutral',
    collection: 'Follow-up',
    keywords: ['campaign', 'creative', 'audience', 'concept', 'testing'],
    reportUses: 1,
  },
  {
    id: 'screen-time-loop',
    text: 'I tell myself I will just check one thing, then two hours disappear. The phone is not the problem; the loop is.',
    participantName: "Liam O'Connor",
    savedBy: 'Casey Morgan',
    savedByRole: 'Admin',
    savedAt: ago(6 * DAY),
    origin: 'response',
    provenance: 'Survey answer',
    quest: 'Q2: Weekend routines',
    task: 'Evening wind-down',
    taskIcon: 'wm-menu-book',
    theme: 'Wellness',
    sentiment: 'negative',
    collection: 'Follow-up',
    keywords: ['screen time', 'phone', 'habit', 'evening', 'focus'],
    reportUses: 1,
  },
  {
    id: 'backyard-table-meal',
    text: 'The best meal I had all summer was not a restaurant. It was a neighbor\'s backyard table with too many dishes and no agenda.',
    participantName: 'Yuki Tanaka',
    savedBy: 'Jordan Lee',
    savedByRole: 'Moderator',
    savedAt: ago(7 * DAY),
    origin: 'response',
    provenance: 'Photo description',
    quest: 'Q3: Summer food',
    task: 'Recipe swap',
    taskIcon: 'wm-breakfast-dining',
    theme: 'Food & drink',
    sentiment: 'positive',
    collection: 'Research bank',
    keywords: ['meal', 'neighbors', 'summer', 'food', 'community'],
    reportUses: 1,
  },
]

export const QUOTE_ORIGIN_OPTIONS: {
  value: QuoteOriginFilter
  label: string
}[] = [
  { value: 'all', label: 'All sources' },
  { value: 'response', label: 'Text responses' },
  { value: 'video', label: 'Video transcripts' },
  { value: 'manual', label: 'Manual notes' },
]

export const QUOTE_SENTIMENT_OPTIONS: {
  value: QuoteSentimentFilter
  label: string
}[] = [
  { value: 'all', label: 'All sentiment' },
  { value: 'positive', label: 'Positive' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'negative', label: 'Negative' },
]

export const QUOTE_SORT_OPTIONS: { value: QuoteSort; label: string }[] = [
  { value: 'recent', label: 'Most recent' },
  { value: 'used', label: 'Most used' },
  { value: 'participant', label: 'Participant A-Z' },
]

export const QUOTE_COLLECTION_OPTIONS: {
  value: QuoteCollectionFilter
  label: string
}[] = [
  { value: 'all', label: 'All collections' },
  ...QUOTE_COLLECTIONS.map((collection) => ({
    value: collection as QuoteCollectionFilter,
    label: collection,
  })),
]

export const DEFAULT_QUOTE_FILTERS: QuoteFilters = {
  query: '',
  origin: 'all',
  sentiment: 'all',
  theme: 'all',
  collection: 'all',
  sort: 'recent',
}

export function getQuoteThemeOptions(quotes: DiaryQuote[]): string[] {
  return [...new Set(quotes.map((quote) => quote.theme))].sort((a, b) =>
    a.localeCompare(b),
  )
}

export function filterQuotes(
  quotes: DiaryQuote[],
  filters: QuoteFilters,
): DiaryQuote[] {
  const query = filters.query.trim().toLowerCase()

  const filtered = quotes.filter((quote) => {
    if (filters.origin !== 'all' && quote.origin !== filters.origin) {
      return false
    }

    if (filters.sentiment !== 'all' && quote.sentiment !== filters.sentiment) {
      return false
    }

    if (filters.theme !== 'all' && quote.theme !== filters.theme) {
      return false
    }

    if (
      filters.collection !== 'all' &&
      quote.collection !== filters.collection
    ) {
      return false
    }

    if (!query) {
      return true
    }

    return [
      quote.text,
      quote.participantName,
      quote.savedBy,
      quote.savedByRole,
      quote.theme,
      quote.collection,
      quote.provenance,
      quote.origin,
      quote.quest ?? '',
      quote.task ?? '',
      ...quote.keywords,
    ]
      .join(' ')
      .toLowerCase()
      .includes(query)
  })

  return [...filtered].sort((a, b) => {
    if (filters.sort === 'used') {
      return b.reportUses - a.reportUses
    }

    if (filters.sort === 'participant') {
      return a.participantName.localeCompare(b.participantName)
    }

    return new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
  })
}

export function getQuoteStats(quotes: DiaryQuote[]): QuoteStats {
  return {
    quoteCount: quotes.length,
    participantCount: new Set(quotes.map((quote) => quote.participantName)).size,
    themeCount: new Set(quotes.map((quote) => quote.theme)).size,
    reportReadyCount: quotes.filter(
      (quote) =>
        quote.collection === 'Report candidates' ||
        quote.reportUses >= 2 ||
        quote.pinned === true,
    ).length,
  }
}

export function getQuoteSentimentCounts(
  quotes: DiaryQuote[],
): QuoteSentimentCount[] {
  const sentiments: QuoteSentiment[] = ['positive', 'neutral', 'negative']
  const total = quotes.length

  if (total === 0) {
    return sentiments.map((sentiment) => ({
      sentiment,
      count: 0,
      percent: 0,
    }))
  }

  let remainingPercent = 100

  return sentiments.map((sentiment, index) => {
    const count = quotes.filter((quote) => quote.sentiment === sentiment).length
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

export function getQuoteThemeCounts(quotes: DiaryQuote[]): QuoteSignalCount[] {
  const counts = new Map<string, number>()

  quotes.forEach((quote) => {
    counts.set(quote.theme, (counts.get(quote.theme) ?? 0) + 1)
  })

  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
}

export function getQuoteCollectionCounts(
  quotes: DiaryQuote[],
): QuoteSignalCount[] {
  const counts = new Map<string, number>()

  quotes.forEach((quote) => {
    counts.set(quote.collection, (counts.get(quote.collection) ?? 0) + 1)
  })

  return QUOTE_COLLECTIONS.map((collection) => ({
    label: collection,
    count: counts.get(collection) ?? 0,
  })).filter((collection) => collection.count > 0)
}

export function getQuoteActivity(quotes: DiaryQuote[]): QuoteActivityPoint[] {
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
    quotes: quotes.filter((quote) => {
      const savedAt = new Date(quote.savedAt)
      return (
        savedAt.getFullYear() === date.getFullYear() &&
        savedAt.getMonth() === date.getMonth() &&
        savedAt.getDate() === date.getDate()
      )
    }).length,
  }))
}

export function formatQuoteTime(isoDate: string): string {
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
