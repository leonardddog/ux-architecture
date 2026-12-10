import type { IWuIcons } from '@npm-questionpro/wick-ui-lib'

export type StudyNavItem = {
  id: string
  label: string
  icon: IWuIcons
  hidden?: boolean
}

export type StudyNavGroup = {
  label?: string
  items: StudyNavItem[]
}

export const STUDY_NAV_GROUPS: StudyNavGroup[] = [
  {
    items: [{ id: 'overview', label: 'Overview', icon: 'wm-dashboard' }],
  },
  {
    label: 'Build',
    items: [{ id: 'edit', label: 'Edit', icon: 'wm-design-services' }],
  },
  {
    label: 'Manage',
    items: [
      { id: 'participants', label: 'Participants', icon: 'wm-group' },
      {
        id: 'moderation',
        label: 'Responses',
        icon: 'wm-heap-snapshot-thumbnail',
      },
    ],
  },
  {
    label: 'Analyze',
    items: [
      { id: 'responses', label: 'Responses', icon: 'wm-comment' },
      { id: 'analytics', label: 'Insights', icon: 'wm-analytics' },
    ],
  },
  {
    label: 'Share',
    items: [
      { id: 'reports', label: 'Reports', icon: 'wm-assignment', hidden: true },
    ],
  },
]

export const STUDY_BOTTOM_NAV: StudyNavItem[] = [
  { id: 'messages', label: 'Messages', icon: 'wm-forum' },
  { id: 'configuration', label: 'Configuration', icon: 'wm-build' },
]

export const STUDY_NAV_ITEMS = [
  ...STUDY_NAV_GROUPS.flatMap((group) => group.items),
  ...STUDY_BOTTOM_NAV,
]

export const STUDY_NAV_VISIBLE_GROUPS = STUDY_NAV_GROUPS.map((group) => ({
  ...group,
  items: group.items.filter((item) => !item.hidden),
})).filter((group) => group.items.length > 0)

export const DEFAULT_SECTION = 'overview'

export type DiaryLocalNavApproach = 'in-nav' | 'in-diary' | 'in-header'

export const DEFAULT_DIARY_LOCAL_NAV: DiaryLocalNavApproach = 'in-header'
