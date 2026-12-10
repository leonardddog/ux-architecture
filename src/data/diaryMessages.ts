export type MessageRole = 'admin' | 'moderator' | 'participant'

export interface MessageMember {
  id: string
  name: string
  role: MessageRole
}

export interface MessageThread {
  id: string
  /** 'direct' threads show the counterpart's name; 'group' threads show `title`. */
  kind: 'direct' | 'group'
  title: string
  /** Roles present in the thread, used for filtering. Excludes the current user. */
  counterpartRoles: MessageRole[]
  members: MessageMember[]
  lastMessageBody: string
  lastMessageSender: string
  lastMessageAt: string
  unread: number
}

export interface ChatMessage {
  id: string
  threadId: string
  senderId: string
  senderName: string
  senderRole: MessageRole
  /** True when the message was sent by the current user. */
  mine: boolean
  body: string
  sentAt: string
}

export interface MessageRoleConfig {
  label: string
  color: string
  background: string
}

export const MESSAGE_ROLE_CONFIG: Record<MessageRole, MessageRoleConfig> = {
  admin: {
    label: 'Admin',
    color: '#7b2cbf',
    background: '#f3e8fd',
  },
  moderator: {
    label: 'Moderator',
    color: '#1b87e6',
    background: '#e7f3fd',
  },
  participant: {
    label: 'Participant',
    color: '#545e6b',
    background: '#f0f2f5',
  },
}

export const MESSAGE_ROLE_ORDER: MessageRole[] = [
  'participant',
  'moderator',
  'admin',
]

const ME = { id: 'me', name: 'Jordan Lee', role: 'moderator' as MessageRole }

export { ME as CURRENT_USER }

export const MESSAGE_THREADS: MessageThread[] = [
  {
    id: 'thread-priya-checkin',
    kind: 'direct',
    title: 'Priya Nair',
    counterpartRoles: ['participant'],
    members: [
      { id: 'priya-nair', name: 'Priya Nair', role: 'participant' },
    ],
    lastMessageBody: 'Thanks, the prompt was clear!',
    lastMessageSender: 'Priya Nair',
    lastMessageAt: '2026-12-09T09:42:00',
    unread: 2,
  },
  {
    id: 'thread-weekly-sync',
    kind: 'group',
    title: 'Weekly research sync',
    counterpartRoles: ['admin', 'moderator'],
    members: [
      { id: 'admin-sara', name: 'Sara Kim', role: 'admin' },
      { id: 'mod-alex', name: 'Alex Chen', role: 'moderator' },
    ],
    lastMessageBody: 'Sharing the updated discussion guide.',
    lastMessageSender: 'Sara Kim',
    lastMessageAt: '2026-12-08T16:20:00',
    unread: 0,
  },
  {
    id: 'thread-daniel-followup',
    kind: 'direct',
    title: 'Daniel Okafor',
    counterpartRoles: ['participant'],
    members: [
      { id: 'daniel-okafor', name: 'Daniel Okafor', role: 'participant' },
    ],
    lastMessageBody: 'Can we move my entry to Friday?',
    lastMessageSender: 'Daniel Okafor',
    lastMessageAt: '2026-12-08T11:05:00',
    unread: 1,
  },
  {
    id: 'thread-panel-qa',
    kind: 'group',
    title: 'Panel questions',
    counterpartRoles: ['participant'],
    members: [
      { id: 'priya-nair', name: 'Priya Nair', role: 'participant' },
      { id: 'tom-becker', name: 'Tom Becker', role: 'participant' },
      { id: 'aisha-khan', name: 'Aisha Khan', role: 'participant' },
    ],
    lastMessageBody: 'Is the incentive paid per entry or at the end?',
    lastMessageSender: 'Aisha Khan',
    lastMessageAt: '2026-12-07T18:44:00',
    unread: 0,
  },
  {
    id: 'thread-escalation',
    kind: 'direct',
    title: 'Sara Kim',
    counterpartRoles: ['admin'],
    members: [{ id: 'admin-sara', name: 'Sara Kim', role: 'admin' }],
    lastMessageBody: 'Please review the flagged response.',
    lastMessageSender: 'Sara Kim',
    lastMessageAt: '2026-12-06T14:12:00',
    unread: 0,
  },
  {
    id: 'thread-aisha-onboarding',
    kind: 'direct',
    title: 'Aisha Khan',
    counterpartRoles: ['participant'],
    members: [{ id: 'aisha-khan', name: 'Aisha Khan', role: 'participant' }],
    lastMessageBody: 'I\u2019m all set up, thank you!',
    lastMessageSender: 'Aisha Khan',
    lastMessageAt: '2026-12-05T10:30:00',
    unread: 0,
  },
]

const MESSAGE_SETS: Record<string, ChatMessage[]> = {
  'thread-priya-checkin': [
    {
      id: 'm1',
      threadId: 'thread-priya-checkin',
      senderId: ME.id,
      senderName: ME.name,
      senderRole: ME.role,
      mine: true,
      body: 'Hi Priya! How is the diary going so far?',
      sentAt: '2026-12-09T09:10:00',
    },
    {
      id: 'm2',
      threadId: 'thread-priya-checkin',
      senderId: 'priya-nair',
      senderName: 'Priya Nair',
      senderRole: 'participant',
      mine: false,
      body: 'Going well! I finished entries 1 and 2 yesterday.',
      sentAt: '2026-12-09T09:22:00',
    },
    {
      id: 'm3',
      threadId: 'thread-priya-checkin',
      senderId: ME.id,
      senderName: ME.name,
      senderRole: ME.role,
      mine: true,
      body: 'Great pace. Let me know if any prompt feels confusing.',
      sentAt: '2026-12-09T09:30:00',
    },
    {
      id: 'm4',
      threadId: 'thread-priya-checkin',
      senderId: 'priya-nair',
      senderName: 'Priya Nair',
      senderRole: 'participant',
      mine: false,
      body: 'Thanks, the prompt was clear!',
      sentAt: '2026-12-09T09:42:00',
    },
  ],
  'thread-weekly-sync': [
    {
      id: 'm5',
      threadId: 'thread-weekly-sync',
      senderId: 'admin-sara',
      senderName: 'Sara Kim',
      senderRole: 'admin',
      mine: false,
      body: 'Sharing the updated discussion guide.',
      sentAt: '2026-12-08T16:20:00',
    },
    {
      id: 'm6',
      threadId: 'thread-weekly-sync',
      senderId: ME.id,
      senderName: ME.name,
      senderRole: ME.role,
      mine: true,
      body: 'Received, I\u2019ll fold it into Friday\u2019s session.',
      sentAt: '2026-12-08T16:45:00',
    },
  ],
  'thread-daniel-followup': [
    {
      id: 'm7',
      threadId: 'thread-daniel-followup',
      senderId: 'daniel-okafor',
      senderName: 'Daniel Okafor',
      senderRole: 'participant',
      mine: false,
      body: 'Can we move my entry to Friday?',
      sentAt: '2026-12-08T11:05:00',
    },
  ],
  'thread-panel-qa': [
    {
      id: 'm8',
      threadId: 'thread-panel-qa',
      senderId: 'aisha-khan',
      senderName: 'Aisha Khan',
      senderRole: 'participant',
      mine: false,
      body: 'Is the incentive paid per entry or at the end?',
      sentAt: '2026-12-07T18:44:00',
    },
    {
      id: 'm9',
      threadId: 'thread-panel-qa',
      senderId: ME.id,
      senderName: ME.name,
      senderRole: ME.role,
      mine: true,
      body: 'At the end of the study, once all entries are reviewed.',
      sentAt: '2026-12-07T19:02:00',
    },
  ],
  'thread-escalation': [
    {
      id: 'm10',
      threadId: 'thread-escalation',
      senderId: 'admin-sara',
      senderName: 'Sara Kim',
      senderRole: 'admin',
      mine: false,
      body: 'Please review the flagged response.',
      sentAt: '2026-12-06T14:12:00',
    },
  ],
  'thread-aisha-onboarding': [
    {
      id: 'm11',
      threadId: 'thread-aisha-onboarding',
      senderId: 'aisha-khan',
      senderName: 'Aisha Khan',
      senderRole: 'participant',
      mine: false,
      body: 'I\u2019m all set up, thank you!',
      sentAt: '2026-12-05T10:30:00',
    },
  ],
}

export function getThreadMessages(threadId: string): ChatMessage[] {
  return MESSAGE_SETS[threadId] ?? []
}

export type MessageFilter = 'all' | 'unread' | MessageRole

export function filterThreads(
  threads: MessageThread[],
  filter: MessageFilter,
  query: string,
): MessageThread[] {
  const needle = query.trim().toLowerCase()

  return threads.filter((thread) => {
    if (filter === 'unread' && thread.unread === 0) {
      return false
    }
    if (
      filter !== 'all' &&
      filter !== 'unread' &&
      !thread.counterpartRoles.includes(filter)
    ) {
      return false
    }
    if (!needle) {
      return true
    }
    return `${thread.title} ${thread.members.map((m) => m.name).join(' ')}`
      .toLowerCase()
      .includes(needle)
  })
}

export function formatMessageTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  )
  const dayDiff = Math.round(
    (startOfToday.getTime() - startOfDate.getTime()) / 86_400_000,
  )

  const time = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })

  if (dayDiff <= 0) {
    return time
  }
  if (dayDiff === 1) {
    return 'Yesterday'
  }
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}
