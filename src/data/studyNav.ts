import type { IWuIcons } from '@npm-questionpro/wick-ui-lib'

export type StudyNavItem = {
  id: string
  label: string
  icon: IWuIcons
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
        label: 'Moderation',
        icon: 'wm-heap-snapshot-thumbnail',
      },
    ],
  },
  {
    label: 'Analyze',
    items: [
      { id: 'responses', label: 'Responses', icon: 'wm-comment' },
      { id: 'analytics', label: 'Analytics', icon: 'wm-analytics' },
    ],
  },
  {
    label: 'Share',
    items: [{ id: 'reports', label: 'Reports', icon: 'wm-assignment' }],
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

export const DEFAULT_SECTION = 'edit'
