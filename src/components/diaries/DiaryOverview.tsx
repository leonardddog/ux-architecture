import {
  WuAvatar,
  WuBadge,
  WuButton,
  WuCard,
  WuCardHeader,
  WuIcon,
} from '@npm-questionpro/wick-ui-lib'
import type { IWuIcons } from '@npm-questionpro/wick-ui-lib'
import type { ReactNode } from 'react'
import {
  DIARY_PARTICIPANTS,
  PARTICIPANT_STATUS_CONFIG,
  PARTICIPANT_STATUS_ORDER,
  getParticipantStatusCounts,
} from '../../data/diaryParticipants'
import { DIARY_MODERATION_ACTIVITIES } from '../../data/diaryModeration'
import {
  MESSAGE_ROLE_CONFIG,
  MESSAGE_THREADS,
} from '../../data/diaryMessages'
import { getParticipantInitials } from '../../data/diaryParticipants'

const CARD_BORDER = 'rgba(0, 0, 0, 0.2)'

const RECENT_ACTIVITY_COUNT = 4
const UNREAD_THREAD_COUNT = 3

function OverviewCard({
  title,
  action,
  className,
  children,
}: {
  title: string
  action?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <WuCard
      rounded
      className={`diary-overview-card wu-flex wu-flex-col${
        className ? ` ${className}` : ''
      }`}
      style={{
        padding: 16,
        gap: 16,
        border: `1px solid ${CARD_BORDER}`,
        borderRadius: 8,
        background: '#fff',
      }}
    >
      <WuCardHeader
        className="diary-overview-card-header wu-flex wu-items-center wu-justify-between"
        style={{
          minHeight: 40,
          marginBottom: 0,
          padding: '0 8px',
          borderBottomColor: '#d8d8d8',
        }}
      >
        <h2 className="diary-overview-card-title">{title}</h2>
        {action && <div className="diary-overview-card-action">{action}</div>}
      </WuCardHeader>

      {children}
    </WuCard>
  )
}

function formatActivityTime(iso: string): string {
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
  if (dayDiff <= 0) {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    })
  }
  if (dayDiff === 1) {
    return 'Yesterday'
  }
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

function StatusBreakdownCard({ onNavigate }: { onNavigate: (id: string) => void }) {
  const counts = getParticipantStatusCounts(DIARY_PARTICIPANTS)
  const total = DIARY_PARTICIPANTS.length

  return (
    <OverviewCard
      title="Participants"
      action={
        <WuButton
          size="sm"
          variant="secondary"
          onClick={() => onNavigate('participants')}
        >
          Manage
        </WuButton>
      }
    >
      <div className="diary-overview-status-list">
        {PARTICIPANT_STATUS_ORDER.map((status) => {
          const config = PARTICIPANT_STATUS_CONFIG[status]
          const count = counts[status]
          const percent = total === 0 ? 0 : Math.round((count / total) * 100)

          return (
            <div className="diary-overview-status-row" key={status}>
              <div className="diary-overview-status-meta">
                <WuIcon icon={config.icon} style={{ fontSize: 16, color: config.color }} />
                <span className="diary-overview-status-label">
                  {config.label}
                </span>
                <span className="diary-overview-status-count">
                  {count} · {percent}%
                </span>
              </div>
              <div
                className="diary-overview-status-track"
                role="progressbar"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${config.label}: ${count} of ${total}`}
              >
                <div
                  className="diary-overview-status-fill"
                  style={{ width: `${percent}%`, background: config.color }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </OverviewCard>
  )
}

function RecentActivityCard({ onNavigate }: { onNavigate: (id: string) => void }) {
  const activities = DIARY_MODERATION_ACTIVITIES.slice(
    0,
    RECENT_ACTIVITY_COUNT,
  )

  return (
    <OverviewCard
      title="Recent responses"
      action={
        <WuButton
          size="sm"
          variant="secondary"
          onClick={() => onNavigate('moderation')}
        >
          Open responses
        </WuButton>
      }
    >
      <ul className="diary-overview-activity-list">
        {activities.map((activity) => (
          <li className="diary-overview-activity" key={activity.id}>
            <WuAvatar
              size="sm"
              fallback={getParticipantInitials(activity.participantName)}
            />
            <div className="diary-overview-activity-body">
              <span className="diary-overview-activity-name">
                {activity.participantName}
              </span>
              <span className="diary-overview-activity-detail">
                {activity.quest} · {activity.task}
              </span>
            </div>
            <span className="diary-overview-activity-time">
              {formatActivityTime(activity.createdAt)}
            </span>
          </li>
        ))}
      </ul>
    </OverviewCard>
  )
}

function MessagesCard({ onNavigate }: { onNavigate: (id: string) => void }) {
  const unreadThreads = MESSAGE_THREADS.filter(
    (thread) => thread.unread > 0,
  ).slice(0, UNREAD_THREAD_COUNT)

  return (
    <OverviewCard
      title="Unread messages"
      action={
        <WuButton
          size="sm"
          variant="secondary"
          onClick={() => onNavigate('messages')}
        >
          Open messages
        </WuButton>
      }
    >
      {unreadThreads.length === 0 ? (
        <p className="diary-overview-empty">
          You&apos;re all caught up — no unread messages.
        </p>
      ) : (
        <ul className="diary-overview-activity-list">
          {unreadThreads.map((thread) => (
            <li className="diary-overview-activity" key={thread.id}>
              <WuAvatar
                size="sm"
                fallback={getParticipantInitials(thread.title)}
              />
              <div className="diary-overview-activity-body">
                <span className="diary-overview-activity-name">
                  {thread.title}
                </span>
                <span className="diary-overview-activity-detail">
                  {thread.lastMessageBody}
                </span>
              </div>
              <WuBadge Content={thread.unread} color="primary" size="sm" />
            </li>
          ))}
        </ul>
      )}
    </OverviewCard>
  )
}

function QuickStatsCard() {
  const counts = getParticipantStatusCounts(DIARY_PARTICIPANTS)
  const total = DIARY_PARTICIPANTS.length
  const pendingReview = counts['pending-review'] + counts.rejected
  const unreadMessages = MESSAGE_THREADS.reduce(
    (sum, thread) => sum + thread.unread,
    0,
  )
  const recentResponses = DIARY_MODERATION_ACTIVITIES.length

  const stats: Array<{
    id: string
    value: string
    label: string
    icon: IWuIcons
  }> = [
    {
      id: 'participants',
      value: String(total),
      label: 'Participants',
      icon: 'wm-group',
    },
    {
      id: 'in-progress',
      value: String(counts['in-progress']),
      label: 'In progress',
      icon: 'wm-schedule',
    },
    {
      id: 'attention',
      value: String(pendingReview),
      label: 'Needs review',
      icon: 'wm-pending',
    },
    {
      id: 'unread',
      value: String(unreadMessages),
      label: 'Unread messages',
      icon: 'wm-forum',
    },
    {
      id: 'responses',
      value: String(recentResponses),
      label: 'Responses logged',
      icon: 'wm-comment',
    },
  ]

  return (
    <OverviewCard title="At a glance">
      <div className="diary-overview-stats">
        {stats.map((stat) => (
          <div className="diary-overview-stat" key={stat.id}>
            <span className="diary-overview-stat-value">{stat.value}</span>
            <span className="diary-overview-stat-label">
              <WuIcon
                icon={stat.icon}
                aria-hidden="true"
                style={{ fontSize: 16 }}
              />
              <span>{stat.label}</span>
            </span>
          </div>
        ))}
      </div>
      <p className="diary-overview-caption">
        Roles in this study:{' '}
        {MESSAGE_ROLE_ORDER_LABELS}
      </p>
    </OverviewCard>
  )
}

const MESSAGE_ROLE_ORDER_LABELS = Object.values(MESSAGE_ROLE_CONFIG)
  .map((config) => config.label.toLowerCase())
  .join(', ')

export function DiaryOverview({
  onNavigate,
}: {
  onNavigate: (id: string) => void
}) {
  return (
    <div className="diary-overview">
      <div className="diary-overview-scroll">
        <QuickStatsCard />
        <div className="diary-overview-grid">
          <StatusBreakdownCard onNavigate={onNavigate} />
          <RecentActivityCard onNavigate={onNavigate} />
          <MessagesCard onNavigate={onNavigate} />
        </div>
      </div>
    </div>
  )
}
