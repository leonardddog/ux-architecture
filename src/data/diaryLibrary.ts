import type { IWuIcons } from '@npm-questionpro/wick-ui-lib'

export type DiaryNavId = 'all' | 'recent' | 'favorites'

const RECENT_LIMIT = 5

export type DiaryView = 'grid' | 'list'

export type DiaryStatus = 'draft' | 'live' | 'paused' | 'terminated'

export type DiaryFilter =
  | { type: 'nav'; value: DiaryNavId }
  | { type: 'folder'; value: string }

export interface DiaryNavItem {
  id: DiaryNavId
  label: string
  icon: IWuIcons
}

export interface DiaryEntry {
  id: string
  title: string
  folder: string
  cover: string
  featured?: boolean
  favorite?: boolean
  status?: DiaryStatus
}

export const DIARY_NAV: DiaryNavItem[] = [
  { id: 'all', label: 'All diaries', icon: 'wm-home-storage' },
  { id: 'recent', label: 'Recent', icon: 'wm-history' },
  { id: 'favorites', label: 'Favorites', icon: 'wm-star' },
]

export const DIARY_LIBRARY_ROUTE = '#/qualitative-research/diaries'

export function diaryStudyRoute(id: string): string {
  return `${DIARY_LIBRARY_ROUTE}/${id}`
}

export function getDiaryEntry(id: string): DiaryEntry | undefined {
  return DIARY_ENTRIES.find((entry) => entry.id === id)
}

export const DIARY_FOLDERS = [
  'Default',
  'Q1 Project 2026',
  'Energizer consumer patterns',
  'North & Latin America',
  'XDay 2026',
  'Mobile app beta',
  'Enterprise rollout',
  'Field research 2026',
  'Brand refresh',
  'Accessibility audit',
]

// One unique cover per entry, served from Unsplash.
const UNSPLASH_COVERS = [
  'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1568992687947-868a62a9f521?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1522542550221-31fd19575a2d?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c8?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1486718448742-163732cd1544?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1479839672679-a46483c0e7c8?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1449157291145-7efd050a4d0e?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=800&q=80',
]

const EXTRA_DIARY_TITLES: Record<string, string[]> = {
  Default: [
    'Weekly habit check-in',
    'Meal planning diary',
    'Sleep quality log',
    'Commute experience study',
  ],
  'Q1 Project 2026': [
    'Spring launch feedback',
    'Pricing page reactions',
    'Beta onboarding diary',
    'Feature prioritization log',
  ],
  'Energizer consumer patterns': [
    'Energy drink occasions',
    'Checkout friction diary',
    'Brand perception interviews',
    'Shelf placement study',
  ],
  'North & Latin America': [
    'Regional onboarding norms',
    'Payment preference study',
    'Support experience diary',
    'Cultural calendar research',
  ],
  'XDay 2026': [
    'XDay teaser reactions',
    'Conference prep diary',
    'Speaker session feedback',
    'Networking follow-ups',
    'Post-event recap',
    'Swag unboxing log',
    'Next-year wishlist',
  ],
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

let extraCoverIndex = 12

const EXTRA_DIARY_ENTRIES: DiaryEntry[] = Object.entries(
  EXTRA_DIARY_TITLES,
).flatMap(([folder, titles]) =>
  titles.map((title, index) => ({
    id: `${slugify(title)}-${index}`,
    title,
    folder,
    cover: UNSPLASH_COVERS[extraCoverIndex++],
  })),
)

EXTRA_DIARY_ENTRIES.forEach((entry, index) => {
  if (index % 6 === 0) {
    entry.status = 'live'
  } else if (index === 1) {
    entry.status = 'paused'
  }
})

export const DIARY_ENTRIES: DiaryEntry[] = [
  {
    id: 'holidays-2026',
    title: 'Holidays 2026',
    folder: 'Default',
    cover: UNSPLASH_COVERS[0],
    favorite: true,
  },
  {
    id: 'summer-consumer-behavior',
    title: 'Summer consumer behavior',
    folder: 'Q1 Project 2026',
    cover: UNSPLASH_COVERS[1],
    status: 'draft',
  },
  {
    id: 'office-rentals',
    title: 'Office rentals',
    folder: 'Energizer consumer patterns',
    cover: UNSPLASH_COVERS[2],
  },
  {
    id: 'design-patterns',
    title: 'Design patterns during this',
    folder: 'North & Latin America',
    cover: UNSPLASH_COVERS[3],
  },
  {
    id: 'screen-recording-2026-09-15',
    title: 'Screen recording – 2026-09-15',
    folder: 'Default',
    cover: UNSPLASH_COVERS[4],
  },
  {
    id: 'onboarding-walkthrough-v3',
    title: 'Onboarding walkthrough v3',
    folder: 'Q1 Project 2026',
    cover: UNSPLASH_COVERS[5],
    featured: true,
    favorite: true,
  },
  {
    id: 'dashboard-mockup-dark',
    title: 'Dashboard mockup (dark)',
    folder: 'Energizer consumer patterns',
    cover: UNSPLASH_COVERS[6],
  },
  {
    id: 'api-documentation-v4-1',
    title: 'API documentation v4.1',
    folder: 'North & Latin America',
    cover: UNSPLASH_COVERS[7],
  },
  {
    id: 'icon-set-navigation-24px',
    title: 'Navigation icon set',
    folder: 'Default',
    cover: UNSPLASH_COVERS[8],
  },
  {
    id: 'inter-variable',
    title: 'Inter variable',
    folder: 'Q1 Project 2026',
    cover: UNSPLASH_COVERS[9],
  },
  {
    id: 'login-page-redesign-v2',
    title: 'Login page redesign v2',
    folder: 'Energizer consumer patterns',
    cover: UNSPLASH_COVERS[10],
  },
  {
    id: 'customer-testimonial-anna',
    title: 'Customer testimonial – Anna',
    folder: 'North & Latin America',
    cover: UNSPLASH_COVERS[11],
    favorite: true,
  },
  ...EXTRA_DIARY_ENTRIES,
]

export function getDiaryFilterLabel(filter: DiaryFilter): string {
  if (filter.type === 'folder') {
    return filter.value
  }

  return DIARY_NAV.find((item) => item.id === filter.value)?.label ?? 'All diaries'
}

export function filterDiaryEntries(
  entries: DiaryEntry[],
  filter: DiaryFilter,
  query: string,
): DiaryEntry[] {
  const needle = query.trim().toLowerCase()

  const matches = entries.filter((entry) => {
    if (
      needle &&
      !`${entry.title} ${entry.folder}`.toLowerCase().includes(needle)
    ) {
      return false
    }

    if (filter.type === 'folder') {
      return entry.folder === filter.value
    }

    if (filter.value === 'favorites') {
      return entry.favorite === true
    }

    return true
  })

  if (filter.type === 'nav' && filter.value === 'recent') {
    return matches.slice(0, RECENT_LIMIT)
  }

  return matches
}
