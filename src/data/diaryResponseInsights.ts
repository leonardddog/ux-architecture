import type { IWuIcons } from '@npm-questionpro/wick-ui-lib'

export type ResponseSignal =
  | 'theme'
  | 'sentiment'
  | 'anomaly'
  | 'quote'
  | 'media'
  | 'follow-up'

export type ResponseSentiment = 'positive' | 'neutral' | 'negative'
export type ResponseType = 'text' | 'photo' | 'video' | 'vote'
export type ResponseStatus = 'new' | 'reviewed' | 'actioned'
export type ResponseSort = 'recent' | 'confidence' | 'participant'

export type ResponseSignalFilter = 'all' | ResponseSignal
export type ResponseSentimentFilter = 'all' | ResponseSentiment

export const RESPONSE_SIGNAL_ORDER: ResponseSignal[] = [
  'anomaly',
  'follow-up',
  'sentiment',
  'theme',
  'quote',
  'media',
]

export const RESPONSE_SIGNAL_LABELS: Record<ResponseSignal, string> = {
  theme: 'Emerging theme',
  sentiment: 'Sentiment shift',
  anomaly: 'Anomaly',
  quote: 'Quote-worthy',
  media: 'Media signal',
  'follow-up': 'Follow-up',
}

export const RESPONSE_TYPE_LABELS: Record<ResponseType, string> = {
  text: 'Text response',
  photo: 'Photo response',
  video: 'Video response',
  vote: 'Vote response',
}

export const RESPONSE_STATUS_LABELS: Record<ResponseStatus, string> = {
  new: 'New',
  reviewed: 'Reviewed',
  actioned: 'Actioned',
}

export interface AnalyzedResponse {
  id: string
  participantName: string
  respondedAt: string
  analyzedAt: string
  quest: string
  task: string
  taskIcon: IWuIcons
  responseType: ResponseType
  signal: ResponseSignal
  sentiment: ResponseSentiment
  confidence: number
  status: ResponseStatus
  summary: string
  rawExcerpt: string
  findings: string[]
  themes: string[]
  keywords: string[]
  rawResponseId?: string
  sourceQuoteId?: string
  sourceReelId?: string
}

export interface AnalyzedResponseFilters {
  query: string
  signal: ResponseSignalFilter
  sentiment: ResponseSentimentFilter
  theme: string
  quest: string
  sort: ResponseSort
}

export interface AnalyzedResponseStats {
  responseCount: number
  participantCount: number
  themeCount: number
  attentionCount: number
}

export interface AnalyzedResponseSignalCount {
  signal: ResponseSignal
  count: number
}

export interface AnalyzedResponseSignalOption {
  value: ResponseSignalFilter
  label: string
}

export interface AnalyzedResponseThemeCount {
  theme: string
  count: number
}

export interface AnalyzedResponseActivityPoint {
  label: string
  responses: number
}

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR
const NOW = Date.now()

function ago(offset: number): string {
  return new Date(NOW - offset).toISOString()
}

export const ANALYZED_RESPONSES: AnalyzedResponse[] = [
  {
    id: 'family-participation-signal',
    participantName: 'Isabella Moreno',
    respondedAt: ago(5 * HOUR),
    analyzedAt: ago(4 * HOUR),
    quest: 'Q1: Vacations 2026',
    task: 'Travel photojournal',
    taskIcon: 'wm-card-travel',
    responseType: 'photo',
    signal: 'theme',
    sentiment: 'positive',
    confidence: 92,
    status: 'new',
    summary:
      'Family participation is emerging as a booking criterion; children want hands-on roles, not passive tagging along.',
    rawExcerpt:
      "I'm eager for experiences that include children, especially ones where they can actually participate instead of just tagging along.",
    findings: [
      'Children participation is a deciding factor',
      'Inclusive language matters',
      'Family-friendly stays should be prioritized',
    ],
    themes: ['Family travel', 'Travel planning'],
    keywords: ['children', 'family', 'inclusion', 'activities', 'travel'],
    sourceQuoteId: 'family-first-travel',
    rawResponseId: 'isabella-family-photo',
  },
  {
    id: 'onboarding-skip-anomaly',
    participantName: 'Lucas Ferreira',
    respondedAt: ago(10 * HOUR),
    analyzedAt: ago(9 * HOUR),
    quest: 'Q4: First-run experience',
    task: 'Onboarding walkthrough',
    taskIcon: 'wm-smart-display',
    responseType: 'video',
    signal: 'anomaly',
    sentiment: 'negative',
    confidence: 96,
    status: 'new',
    summary:
      'Invite-step confusion is producing hesitation right before teammate invites; the skip affordance is being missed.',
    rawExcerpt:
      'This is where I paused. I was not sure if the invite step was required. If the skip option were clearer, I would have kept moving.',
    findings: [
      'Skip option is not discoverable',
      'Invite step feels mandatory',
      'Users pause before continuing',
    ],
    themes: ['Onboarding', 'Activation'],
    keywords: ['onboarding', 'skip', 'invite', 'confusion', 'setup'],
    sourceReelId: 'onboarding-stuck-point',
    rawResponseId: 'lucas-onboarding-video',
  },
  {
    id: 'prototype-speed-impression',
    participantName: 'Priya Nair',
    respondedAt: ago(1 * DAY),
    analyzedAt: ago(1 * DAY),
    quest: 'Q4: First-run experience',
    task: 'Prototype review',
    taskIcon: 'wm-smart-display',
    responseType: 'video',
    signal: 'sentiment',
    sentiment: 'positive',
    confidence: 81,
    status: 'actioned',
    summary:
      'Faster perceived performance is lifting sentiment before users can articulate why.',
    rawExcerpt:
      'The first screen feels much cleaner than the old version. Overall it feels faster, even before I know why.',
    findings: [
      'Speed is felt before it is understood',
      'Navigation cleanup supports confidence',
    ],
    themes: ['Product feedback', 'Performance'],
    keywords: ['prototype', 'performance', 'navigation', 'first impression'],
    sourceReelId: 'prototype-first-look',
    sourceQuoteId: 'faster-before-why',
    rawResponseId: 'priya-prototype-video',
  },
  {
    id: 'dashboard-empty-state-win',
    participantName: 'Sofia Rossi',
    respondedAt: ago(3 * DAY),
    analyzedAt: ago(3 * DAY),
    quest: 'Q4: First-run experience',
    task: 'Dashboard review',
    taskIcon: 'wm-dashboard',
    responseType: 'text',
    signal: 'sentiment',
    sentiment: 'positive',
    confidence: 88,
    status: 'reviewed',
    summary:
      'Empty states are reducing first-run uncertainty and making the dashboard feel immediately useful.',
    rawExcerpt:
      'The dashboard now answers the first question before I have to search. The empty states are doing a lot of work.',
    findings: [
      'First question is answered upfront',
      'Empty states reduce uncertainty',
    ],
    themes: ['Product feedback', 'Onboarding'],
    keywords: ['dashboard', 'empty state', 'first question', 'metrics'],
    sourceQuoteId: 'dashboard-empty-states',
    rawResponseId: 'sofia-dashboard-text',
  },
  {
    id: 'bakery-line-local-tip',
    participantName: 'Tom Becker',
    respondedAt: ago(4 * DAY),
    analyzedAt: ago(4 * DAY),
    quest: 'Q3: Summer food',
    task: 'Local favorites',
    taskIcon: 'wm-breakfast-dining',
    responseType: 'photo',
    signal: 'quote',
    sentiment: 'positive',
    confidence: 84,
    status: 'reviewed',
    summary:
      'A concrete local tip is resonating: side-door access turns a long line into a quick win.',
    rawExcerpt:
      'The tiny bakery on the corner sold out of cinnamon rolls by 8am every day. Worth setting an alarm for — I went back three mornings in a row.',
    findings: [
      'Specific tactics beat generic praise',
      'Local knowledge is shareable',
    ],
    themes: ['Food & drink', 'Local discovery'],
    keywords: ['bakery', 'line', 'cinnamon roll', 'local', 'food'],
    sourceQuoteId: 'market-line-secret',
    rawResponseId: 'tom-bakery-photo',
  },
  {
    id: 'quiet-trail-slowdown',
    participantName: 'Noah Jensen',
    respondedAt: ago(3 * DAY),
    analyzedAt: ago(2 * DAY),
    quest: 'Q1: Vacations 2026',
    task: 'Travel photojournal',
    taskIcon: 'wm-card-travel',
    responseType: 'photo',
    signal: 'theme',
    sentiment: 'positive',
    confidence: 86,
    status: 'reviewed',
    summary:
      'Slow travel moments are clustering around nature, quiet, and low-density settings.',
    rawExcerpt:
      'Found a quiet trail behind the rental house and walked it every morning. The light through the trees was unreal, and it made the whole trip feel slower in the best way.',
    findings: [
      'Quiet settings drive satisfaction',
      'Slower pace is a feature',
    ],
    themes: ['Travel stories', 'Wellness'],
    keywords: ['trail', 'light', 'travel', 'vacation', 'nature'],
    sourceQuoteId: 'quiet-trail-light',
    rawResponseId: 'noah-trail-photo',
  },
  {
    id: 'phone-loop-friction',
    participantName: "Liam O'Connor",
    respondedAt: ago(6 * DAY),
    analyzedAt: ago(6 * DAY),
    quest: 'Q2: Weekend routines',
    task: 'Evening wind-down',
    taskIcon: 'wm-menu-book',
    responseType: 'text',
    signal: 'follow-up',
    sentiment: 'negative',
    confidence: 79,
    status: 'new',
    summary:
      'The screen-time loop is described as habitual rather than intentional; participants want friction, not more willpower.',
    rawExcerpt:
      'I tell myself I will just check one thing, then two hours disappear. The phone is not the problem; the loop is.',
    findings: [
      'Habit loop is the barrier',
      'Phone removal works better than moderation',
    ],
    themes: ['Wellness', 'Habits'],
    keywords: ['screen time', 'phone', 'habit', 'evening', 'focus'],
    sourceQuoteId: 'screen-time-loop',
    rawResponseId: 'liam-screen-time-text',
  },
  {
    id: 'label-consistency-risk',
    participantName: 'Ethan Wong',
    respondedAt: ago(5 * DAY),
    analyzedAt: ago(5 * DAY),
    quest: 'Q4: First-run experience',
    task: 'Component review',
    taskIcon: 'wm-task-alt',
    responseType: 'text',
    signal: 'anomaly',
    sentiment: 'negative',
    confidence: 90,
    status: 'new',
    summary:
      'Inconsistent action verbs are creating avoidable decision cost across the component library.',
    rawExcerpt:
      'Save, Submit, and Confirm all mean slightly different things here. Pick one verb and stick to it.',
    findings: [
      'Save/Submit/Confirm are ambiguous',
      'Shared verb list would reduce guesswork',
    ],
    themes: ['Design critique', 'UX consistency'],
    keywords: ['labels', 'buttons', 'consistency', 'design system', 'ux'],
    sourceQuoteId: 'labels-mean-different',
    rawResponseId: 'ethan-labels-text',
  },
  {
    id: 'campaign-sharp-version',
    participantName: 'Grace Adeyemi',
    respondedAt: ago(6 * DAY),
    analyzedAt: ago(6 * DAY),
    quest: 'Q5: Brand campaign',
    task: 'Creative review',
    taskIcon: 'wm-campaign',
    responseType: 'text',
    signal: 'follow-up',
    sentiment: 'neutral',
    confidence: 74,
    status: 'new',
    summary:
      'One campaign direction is clearly sharper; recommend testing it with returning customers before broad rollout.',
    rawExcerpt:
      'The first concept feels broad; the second one is much sharper. I would test the sharper version with returning customers first.',
    findings: [
      'Second concept is more specific',
      'Audience fit differs by concept',
    ],
    themes: ['Campaign feedback', 'Creative testing'],
    keywords: ['campaign', 'creative', 'audience', 'concept', 'testing'],
    sourceQuoteId: 'campaign-sharp-version',
    rawResponseId: 'grace-campaign-text',
  },
  {
    id: 'family-bailout-option',
    participantName: 'Fatima Al-Hassan',
    respondedAt: ago(5 * DAY),
    analyzedAt: ago(4 * DAY),
    quest: 'Q1: Vacations 2026',
    task: 'Vacation plans',
    taskIcon: 'wm-thumbs-up-down',
    responseType: 'vote',
    signal: 'theme',
    sentiment: 'positive',
    confidence: 89,
    status: 'new',
    summary:
      'Family travelers want built-in flexibility: naps, snacks, and a bailout option.',
    rawExcerpt:
      'Travel with kids only works when the plan leaves room for naps, snacks, and a bailout option. I would book family-friendly stays first.',
    findings: [
      'Flexibility is a requirement',
      'Family-friendly stays reduce risk',
    ],
    themes: ['Family travel', 'Travel planning'],
    keywords: ['kids', 'family', 'travel', 'planning', 'flexibility'],
    sourceQuoteId: 'family-bailout-option',
    rawResponseId: 'fatima-vacation-vote',
  },
  {
    id: 'backyard-table-community',
    participantName: 'Yuki Tanaka',
    respondedAt: ago(7 * DAY),
    analyzedAt: ago(7 * DAY),
    quest: 'Q3: Summer food',
    task: 'Recipe swap',
    taskIcon: 'wm-breakfast-dining',
    responseType: 'photo',
    signal: 'quote',
    sentiment: 'positive',
    confidence: 83,
    status: 'reviewed',
    summary:
      'The most memorable food moment is social and low-fi, not restaurant-driven.',
    rawExcerpt:
      "The best meal I had all summer was not a restaurant. It was a neighbor's backyard table with too many dishes and no agenda.",
    findings: [
      'Community context beats venue',
      'Informal meals are highly memorable',
    ],
    themes: ['Food & drink', 'Community'],
    keywords: ['meal', 'neighbors', 'summer', 'food', 'community'],
    sourceQuoteId: 'backyard-table-meal',
    rawResponseId: 'yuki-backyard-photo',
  },
  {
    id: 'desk-setup-constraints',
    participantName: 'Daniel Okafor',
    respondedAt: ago(2 * DAY),
    analyzedAt: ago(1 * DAY),
    quest: 'Q2: Weekend routines',
    task: 'Work setup',
    taskIcon: 'wm-home-work',
    responseType: 'video',
    signal: 'media',
    sentiment: 'neutral',
    confidence: 78,
    status: 'reviewed',
    summary:
      'Workspace videos are surfacing practical setup constraints, especially cable management and natural light.',
    rawExcerpt:
      'This is the whole setup: one monitor, one lamp, and a shelf for everything else. The cable tray made the biggest difference for focus.',
    findings: [
      'Cable management affects focus',
      'Natural light is still a gap',
    ],
    themes: ['Work setup', 'Productivity'],
    keywords: ['desk', 'home office', 'setup', 'monitor', 'focus'],
    sourceReelId: 'desk-tour-before-standup',
    rawResponseId: 'daniel-desk-video',
  },
  {
    id: 'beach-private-morning',
    participantName: 'Nathan Lopez',
    respondedAt: ago(2 * DAY),
    analyzedAt: ago(2 * DAY),
    quest: 'Q1: Vacations 2026',
    task: 'Travel photojournal',
    taskIcon: 'wm-card-travel',
    responseType: 'photo',
    signal: 'quote',
    sentiment: 'positive',
    confidence: 85,
    status: 'actioned',
    summary:
      'A quiet pre-checkout morning is being read as the emotional peak of the trip.',
    rawExcerpt:
      'Nobody was awake yet, which made the whole beach feel private. I wish every vacation had more of that.',
    findings: [
      'Quiet moments drive emotional peaks',
      'Routine before travel day matters',
    ],
    themes: ['Travel stories', 'Wellness'],
    keywords: ['beach', 'vacation', 'morning', 'travel', 'quiet'],
    sourceQuoteId: 'beach-private-morning',
    rawResponseId: 'nathan-beach-photo',
  },
]

export const RESPONSE_SIGNAL_OPTIONS: AnalyzedResponseSignalOption[] = [
  { value: 'all', label: 'All signals' },
  ...RESPONSE_SIGNAL_ORDER.map((signal) => ({
    value: signal as ResponseSignalFilter,
    label: RESPONSE_SIGNAL_LABELS[signal],
  })),
]

export const RESPONSE_SENTIMENT_OPTIONS: {
  value: ResponseSentimentFilter
  label: string
}[] = [
  { value: 'all', label: 'All sentiment' },
  { value: 'positive', label: 'Positive' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'negative', label: 'Negative' },
]

export const RESPONSE_SORT_OPTIONS: { value: ResponseSort; label: string }[] = [
  { value: 'recent', label: 'Recently analyzed' },
  { value: 'confidence', label: 'Highest confidence' },
  { value: 'participant', label: 'Participant A-Z' },
]

export const DEFAULT_ANALYZED_RESPONSE_FILTERS: AnalyzedResponseFilters = {
  query: '',
  signal: 'all',
  sentiment: 'all',
  theme: 'all',
  quest: 'all',
  sort: 'recent',
}

export function getAnalyzedResponseQuestOptions(
  responses: AnalyzedResponse[],
): string[] {
  return [...new Set(responses.map((response) => response.quest))].sort((a, b) =>
    a.localeCompare(b),
  )
}

export function getAnalyzedResponseThemeOptions(
  responses: AnalyzedResponse[],
): string[] {
  return [
    ...new Set(responses.flatMap((response) => response.themes)),
  ].sort((a, b) => a.localeCompare(b))
}

export function filterAnalyzedResponses(
  responses: AnalyzedResponse[],
  filters: AnalyzedResponseFilters,
): AnalyzedResponse[] {
  const query = filters.query.trim().toLowerCase()

  const filtered = responses.filter((response) => {
    if (filters.signal !== 'all' && response.signal !== filters.signal) {
      return false
    }

    if (filters.sentiment !== 'all' && response.sentiment !== filters.sentiment) {
      return false
    }

    if (filters.theme !== 'all' && !response.themes.includes(filters.theme)) {
      return false
    }

    if (filters.quest !== 'all' && response.quest !== filters.quest) {
      return false
    }

    if (!query) {
      return true
    }

    return [
      response.summary,
      response.rawExcerpt,
      response.participantName,
      response.quest,
      response.task,
      response.signal,
      RESPONSE_SIGNAL_LABELS[response.signal],
      RESPONSE_TYPE_LABELS[response.responseType],
      ...response.findings,
      ...response.themes,
      ...response.keywords,
    ]
      .join(' ')
      .toLowerCase()
      .includes(query)
  })

  return [...filtered].sort((a, b) => {
    if (filters.sort === 'confidence') {
      return b.confidence - a.confidence
    }

    if (filters.sort === 'participant') {
      return a.participantName.localeCompare(b.participantName)
    }

    return (
      new Date(b.analyzedAt).getTime() - new Date(a.analyzedAt).getTime()
    )
  })
}

export function getAnalyzedResponseStats(
  responses: AnalyzedResponse[],
): AnalyzedResponseStats {
  return {
    responseCount: responses.length,
    participantCount: new Set(
      responses.map((response) => response.participantName),
    ).size,
    themeCount: new Set(responses.flatMap((response) => response.themes)).size,
    attentionCount: responses.filter(
      (response) =>
        response.status === 'new' ||
        response.signal === 'anomaly' ||
        response.signal === 'follow-up',
    ).length,
  }
}

export function getAnalyzedResponseSignalCounts(
  responses: AnalyzedResponse[],
): AnalyzedResponseSignalCount[] {
  return RESPONSE_SIGNAL_ORDER.map((signal) => ({
    signal,
    count: responses.filter((response) => response.signal === signal).length,
  }))
}

export function getAnalyzedResponseThemeCounts(
  responses: AnalyzedResponse[],
): AnalyzedResponseThemeCount[] {
  const counts = new Map<string, number>()

  responses.forEach((response) => {
    response.themes.forEach((theme) => {
      counts.set(theme, (counts.get(theme) ?? 0) + 1)
    })
  })

  return [...counts.entries()]
    .map(([theme, count]) => ({ theme, count }))
    .sort((a, b) => b.count - a.count || a.theme.localeCompare(b.theme))
}

export function getAnalyzedResponseActivity(
  responses: AnalyzedResponse[],
): AnalyzedResponseActivityPoint[] {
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
    responses: responses.filter((response) => {
      const analyzedAt = new Date(response.analyzedAt)
      return (
        analyzedAt.getFullYear() === date.getFullYear() &&
        analyzedAt.getMonth() === date.getMonth() &&
        analyzedAt.getDate() === date.getDate()
      )
    }).length,
  }))
}

export function formatAnalyzedResponseTime(isoDate: string): string {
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
