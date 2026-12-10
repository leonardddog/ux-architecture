import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { WuButton, WuIcon } from '@npm-questionpro/wick-ui-lib'
import type { IWuIcons } from '@npm-questionpro/wick-ui-lib'
import {
  DIARY_ENTRIES,
  DIARY_LIBRARY_ROUTE,
  diaryStudyRoute,
  filterDiaryEntries,
} from '../../data/diaryLibrary'
import type { DiaryEntry, DiaryStatus } from '../../data/diaryLibrary'
import {
  DIARY_MODERATION_ACTIVITIES,
  formatModerationTime,
} from '../../data/diaryModeration'
import {
  ANALYZED_RESPONSES,
  RESPONSE_TYPE_LABELS,
  formatAnalyzedResponseTime,
  getAnalyzedResponseStats,
} from '../../data/diaryResponseInsights'
import { DIARY_PARTICIPANTS } from '../../data/diaryParticipants'
import { MESSAGE_THREADS, formatMessageTime } from '../../data/diaryMessages'
import { QUOTES, formatQuoteTime } from '../../data/diaryQuotes'
import { REELS, formatReelTime } from '../../data/diaryReels'

const DAY = 24 * 60 * 60 * 1000

const STATUS_BADGE: Record<
  DiaryStatus,
  { label: string; color: string; background: string }
> = {
  draft: { label: 'Draft', color: '#1b87e6', background: '#e7f3fd' },
  live: { label: 'Live', color: '#42bd84', background: '#f4fbf4' },
  paused: { label: 'Paused', color: '#b26a00', background: '#fff6e5' },
  terminated: { label: 'Terminated', color: '#c62828', background: '#fdecec' },
}

const DIARY_LIVE_COUNT = DIARY_ENTRIES.filter(
  (entry) => (entry.status ?? 'draft') === 'live',
).length
const DIARY_DRAFT_COUNT = DIARY_ENTRIES.filter(
  (entry) => (entry.status ?? 'draft') === 'draft',
).length

const STUDY_TYPES: {
  id: string
  label: string
  icon: IWuIcons
  route: string
  count: number
  detail: string
}[] = [
  {
    id: 'diaries',
    label: 'Diaries',
    icon: 'wm-auto-stories',
    route: DIARY_LIBRARY_ROUTE,
    count: DIARY_ENTRIES.length,
    detail: `${DIARY_LIVE_COUNT} live · ${DIARY_DRAFT_COUNT} draft`,
  },
  {
    id: 'usability-tests',
    label: 'Usability tests',
    icon: 'wm-science',
    route: '#/ux-research/usability-tests',
    count: 0,
    detail: 'No studies yet',
  },
  {
    id: 'interviews',
    label: 'Interviews',
    icon: 'wm-frame-person-mic',
    route: '#/qualitative-research/interviews',
    count: 0,
    detail: 'No studies yet',
  },
  {
    id: 'focus-groups',
    label: 'Focus groups',
    icon: 'wm-groups',
    route: '#/qualitative-research/focus-groups',
    count: 0,
    detail: 'No studies yet',
  },
]

function truncate(text: string, max = 90): string {
  if (text.length <= max) {
    return text
  }

  return `${text.slice(0, max).trimEnd()}…`
}

function needsAttention(status: string, signal: string): boolean {
  return status === 'new' || signal === 'anomaly' || signal === 'follow-up'
}

function HomePanel({
  title,
  action,
  children,
}: {
  title: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="home-panel" aria-label={title}>
      <div className="home-panel-header">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

function HomeMetric({
  icon,
  value,
  label,
  detail,
}: {
  icon: IWuIcons
  value: string | number
  label: string
  detail: string
}) {
  return (
    <div className="home-metric">
      <span className="home-metric-icon" aria-hidden="true">
        <WuIcon icon={icon} style={{ fontSize: 18 }} />
      </span>
      <span className="home-metric-value">{value}</span>
      <span className="home-metric-label">{label}</span>
      <span className="home-metric-detail">{detail}</span>
    </div>
  )
}

function StudyCard({ entry }: { entry: DiaryEntry }) {
  const status = entry.status ?? 'draft'
  const badge = STATUS_BADGE[status]

  return (
    <button
      type="button"
      className="home-study-card"
      onClick={() => {
        window.location.hash = diaryStudyRoute(entry.id)
      }}
    >
      <span className="home-study-cover">
        <img src={entry.cover} alt="" loading="lazy" />
        <span
          className="home-study-badge"
          style={{ color: badge.color, background: badge.background }}
        >
          {badge.label}
        </span>
      </span>
      <span className="home-study-info">
        <span className="home-study-title" title={entry.title}>
          {entry.title}
        </span>
        <span className="home-study-folder">{entry.folder}</span>
      </span>
      {entry.favorite ? (
        <WuIcon
          icon="wm-star"
          aria-label="Favorite"
          className="home-study-favorite"
          style={{ fontSize: 16, color: '#1b87e6' }}
        />
      ) : null}
    </button>
  )
}

export function HomeDashboard() {
  const stats = useMemo(() => {
    const weekAgo = Date.now() - 7 * DAY
    const responseStats = getAnalyzedResponseStats(ANALYZED_RESPONSES)

    return {
      totalStudies: STUDY_TYPES.reduce((sum, type) => sum + type.count, 0),
      responsesThisWeek: ANALYZED_RESPONSES.filter(
        (response) => Date.parse(response.respondedAt) >= weekAgo,
      ).length,
      pendingModeration:
        DIARY_MODERATION_ACTIVITIES.length +
        ANALYZED_RESPONSES.filter((response) => response.status === 'new')
          .length,
      openFollowUps: responseStats.attentionCount,
    }
  }, [])

  const attentionItems = useMemo(() => {
    const items = [
      ...DIARY_MODERATION_ACTIVITIES.map((activity) => ({
        id: `moderation-${activity.id}`,
        icon: activity.taskIcon,
        title: `${activity.participantName} · ${activity.task}`,
        detail: activity.quest,
        at: activity.createdAt,
        action: 'Review',
        source: 'Diary',
      })),
      ...ANALYZED_RESPONSES.filter((response) =>
        needsAttention(response.status, response.signal),
      ).map((response) => ({
        id: `response-${response.id}`,
        icon: response.taskIcon,
        title: truncate(response.summary, 110),
        detail: `${response.participantName} · ${RESPONSE_TYPE_LABELS[response.responseType]}`,
        at: response.respondedAt,
        action: response.status === 'new' ? 'Review' : 'Deep dive',
        source: 'Diary',
      })),
    ]

    return items
      .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
      .slice(0, 6)
  }, [])

  const recentStudies = useMemo(
    () =>
      filterDiaryEntries(DIARY_ENTRIES, { type: 'nav', value: 'all' }, '')
        .filter((entry) => entry.id !== 'summer-consumer-behavior')
        .slice(0, 5),
    [],
  )

  const feedItems = useMemo(() => {
    const items = [
      ...QUOTES.map((quote) => ({
        id: `quote-${quote.id}`,
        icon: 'wm-format-quote' as IWuIcons,
        title: 'Quote saved',
        detail: `“${truncate(quote.text, 80)}” — ${quote.savedBy}`,
        at: quote.savedAt,
        time: formatQuoteTime(quote.savedAt),
        source: 'Diary',
      })),
      ...REELS.map((reel) => ({
        id: `reel-${reel.id}`,
        icon: 'wm-videocam' as IWuIcons,
        title: 'New clip saved',
        detail: `${reel.participantName} · ${reel.title}`,
        at: reel.createdAt,
        time: formatReelTime(reel.createdAt),
        source: 'Diary',
      })),
      ...ANALYZED_RESPONSES.map((response) => ({
        id: `response-${response.id}`,
        icon: response.taskIcon,
        title: 'Response analyzed',
        detail: `${response.participantName} — ${truncate(response.summary, 80)}`,
        at: response.respondedAt,
        time: formatAnalyzedResponseTime(response.respondedAt),
        source: 'Diary',
      })),
      ...MESSAGE_THREADS.filter((thread) => thread.unread > 0).map(
        (thread) => ({
          id: `thread-${thread.id}`,
          icon: 'wm-forum' as IWuIcons,
          title: `Unread messages — ${thread.title}`,
          detail: `${thread.unread} new · last from ${thread.lastMessageSender}`,
          at: thread.lastMessageAt,
          time: formatMessageTime(thread.lastMessageAt),
          source: 'Diary',
        }),
      ),
    ]

    return items
      .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
      .slice(0, 8)
  }, [])

  const recruitment = useMemo(() => {
    const weekAgo = Date.now() - 7 * DAY
    const completedEntries = DIARY_PARTICIPANTS.reduce(
      (sum, participant) => sum + participant.completedEntries,
      0,
    )
    const totalEntries = DIARY_PARTICIPANTS.reduce(
      (sum, participant) => sum + participant.totalEntries,
      0,
    )

    const countByStatus = (status: string) =>
      DIARY_PARTICIPANTS.filter((participant) => participant.status === status)
        .length

    return {
      completionPercent:
        totalEntries === 0
          ? 0
          : Math.round((completedEntries / totalEntries) * 100),
      invited: countByStatus('invited'),
      pendingReview: countByStatus('pending-review'),
      quietParticipants: DIARY_PARTICIPANTS.filter(
        (participant) => Date.parse(participant.lastActivity) < weekAgo,
      ).length,
      draftsToLaunch: DIARY_ENTRIES.filter(
        (entry) => (entry.status ?? 'draft') === 'draft',
      ).length,
      liveNow: DIARY_ENTRIES.filter(
        (entry) => (entry.status ?? 'draft') === 'live',
      ).length,
    }
  }, [])

  return (
    <div className="home-dashboard">
      <div className="home-kpis">
        <HomeMetric
          icon="wm-home-storage"
          value={stats.totalStudies}
          label="Total studies"
          detail="across all study types"
        />
        <HomeMetric
          icon="wm-analytics"
          value={stats.responsesThisWeek}
          label="Responses this week"
          detail="analyzed entries received"
        />
        <HomeMetric
          icon="wm-warning"
          value={stats.pendingModeration}
          label="Needs review"
          detail="moderation & new signals"
        />
        <HomeMetric
          icon="wm-task-alt"
          value={stats.openFollowUps}
          label="Open follow-ups"
          detail="anomalies & flagged items"
        />
      </div>

      <HomePanel title="Study types">
        <div className="home-types">
          {STUDY_TYPES.map((type) => (
            <button
              key={type.id}
              type="button"
              className="home-type-card"
              onClick={() => {
                window.location.hash = type.route
              }}
            >
              <span className="home-type-icon" aria-hidden="true">
                <WuIcon icon={type.icon} style={{ fontSize: 18 }} />
              </span>
              <span className="home-type-body">
                <span className="home-type-label">{type.label}</span>
                <span className="home-type-detail">{type.detail}</span>
              </span>
              <span className="home-type-count">{type.count}</span>
            </button>
          ))}
        </div>
      </HomePanel>

      <div className="home-columns">
        <HomePanel title="Needs attention">
          {attentionItems.length > 0 ? (
            <ul className="home-attention-list">
              {attentionItems.map((item) => (
                <li key={item.id} className="home-attention-item">
                  <span className="home-attention-icon" aria-hidden="true">
                    <WuIcon icon={item.icon} style={{ fontSize: 16 }} />
                  </span>
                  <span className="home-attention-body">
                    <span className="home-attention-title" title={item.title}>
                      {item.title}
                    </span>
                    <span className="home-attention-detail">{item.detail}</span>
                  </span>
                  <span className="home-item-source">{item.source}</span>
                  <span className="home-attention-time">
                    {formatModerationTime(item.at)}
                  </span>
                  <WuButton
                    size="sm"
                    variant="secondary"
                    onClick={() => console.log('open attention item', item.id)}
                  >
                    {item.action}
                  </WuButton>
                </li>
              ))}
            </ul>
          ) : (
            <p className="home-empty">Nothing needs attention right now.</p>
          )}
        </HomePanel>

        <HomePanel title="Deadlines & recruitment">
          <div className="home-recruitment">
            <div className="home-recruitment-progress">
              <div className="home-recruitment-progress-meta">
                <span>Study completion</span>
                <span>{recruitment.completionPercent}%</span>
              </div>
              <div
                className="home-recruitment-bar"
                role="progressbar"
                aria-valuenow={recruitment.completionPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <span
                  style={{ width: `${recruitment.completionPercent}%` }}
                />
              </div>
            </div>
            <ul className="home-recruitment-list">
              <li>
                <WuIcon icon="wm-mail" aria-hidden="true" />
                <span>Pending invitations</span>
                <strong>{recruitment.invited}</strong>
              </li>
              <li>
                <WuIcon icon="wm-pending" aria-hidden="true" />
                <span>Awaiting review</span>
                <strong>{recruitment.pendingReview}</strong>
              </li>
              <li>
                <WuIcon icon="wm-history" aria-hidden="true" />
                <span>Quiet &gt;7 days</span>
                <strong>{recruitment.quietParticipants}</strong>
              </li>
              <li>
                <WuIcon icon="wm-edit-document" aria-hidden="true" />
                <span>Drafts to launch</span>
                <strong>{recruitment.draftsToLaunch}</strong>
              </li>
              <li>
                <WuIcon icon="wm-play-arrow" aria-hidden="true" />
                <span>Live now</span>
                <strong>{recruitment.liveNow}</strong>
              </li>
            </ul>
          </div>
        </HomePanel>
      </div>

      <HomePanel title="Continue where you left off">
        <div className="home-studies">
          {recentStudies.map((entry) => (
            <StudyCard key={entry.id} entry={entry} />
          ))}
        </div>
      </HomePanel>

      <HomePanel title="Recent activity">
        <ul className="home-feed">
          {feedItems.map((item) => (
            <li key={item.id} className="home-feed-item">
              <span className="home-feed-icon" aria-hidden="true">
                <WuIcon icon={item.icon} style={{ fontSize: 16 }} />
              </span>
              <span className="home-feed-body">
                <span className="home-feed-title">{item.title}</span>
                <span className="home-feed-detail" title={item.detail}>
                  {item.detail}
                </span>
              </span>
              <span className="home-item-source">{item.source}</span>
              <span className="home-feed-time">{item.time}</span>
            </li>
          ))}
        </ul>
      </HomePanel>
    </div>
  )
}
