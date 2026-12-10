import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  WuAvatar,
  WuButton,
  WuIcon,
  WuInput,
  WuSelect,
} from '@npm-questionpro/wick-ui-lib'
import type { IWuIcons } from '@npm-questionpro/wick-ui-lib'
import {
  DIARY_PARTICIPANTS,
  getParticipantInitials,
} from '../../data/diaryParticipants'
import {
  ANALYZED_RESPONSES,
  DEFAULT_ANALYZED_RESPONSE_FILTERS,
  RESPONSE_SENTIMENT_OPTIONS,
  RESPONSE_SIGNAL_LABELS,
  RESPONSE_SIGNAL_OPTIONS,
  RESPONSE_SORT_OPTIONS,
  RESPONSE_STATUS_LABELS,
  RESPONSE_TYPE_LABELS,
  filterAnalyzedResponses,
  formatAnalyzedResponseTime,
  getAnalyzedResponseActivity,
  getAnalyzedResponseQuestOptions,
  getAnalyzedResponseSignalCounts,
  getAnalyzedResponseStats,
  getAnalyzedResponseThemeCounts,
  getAnalyzedResponseThemeOptions,
} from '../../data/diaryResponseInsights'
import type {
  AnalyzedResponse,
  AnalyzedResponseFilters,
  AnalyzedResponseThemeCount,
  ResponseSentiment,
  ResponseSignal,
  ResponseStatus,
  ResponseSort,
  ResponseType,
} from '../../data/diaryResponseInsights'

const SENTIMENT_LABELS: Record<ResponseSentiment, string> = {
  positive: 'Positive',
  neutral: 'Neutral',
  negative: 'Negative',
}

const SIGNAL_ICONS: Record<ResponseSignal, IWuIcons> = {
  theme: 'wm-label',
  sentiment: 'wm-sentiment-satisfied',
  anomaly: 'wm-warning',
  quote: 'wm-format-quote',
  media: 'wm-videocam',
  'follow-up': 'wm-task-alt',
}

const RESPONSE_TYPE_ICONS: Record<ResponseType, IWuIcons> = {
  text: 'wm-chat-bubble',
  photo: 'wm-image',
  video: 'wm-videocam',
  vote: 'wm-thumbs-up-down',
}

function hasActiveFilters(filters: AnalyzedResponseFilters): boolean {
  return (
    filters.query.trim() !== '' ||
    filters.signal !== DEFAULT_ANALYZED_RESPONSE_FILTERS.signal ||
    filters.sentiment !== DEFAULT_ANALYZED_RESPONSE_FILTERS.sentiment ||
    filters.theme !== DEFAULT_ANALYZED_RESPONSE_FILTERS.theme ||
    filters.quest !== DEFAULT_ANALYZED_RESPONSE_FILTERS.quest ||
    filters.sort !== DEFAULT_ANALYZED_RESPONSE_FILTERS.sort
  )
}

function participantSegment(name: string): string | undefined {
  return DIARY_PARTICIPANTS.find((participant) => participant.name === name)
    ?.segment
}

function needsAttention(response: AnalyzedResponse): boolean {
  return (
    response.status === 'new' ||
    response.signal === 'anomaly' ||
    response.signal === 'follow-up'
  )
}

function nextStatus(status: ResponseStatus): ResponseStatus {
  if (status === 'new') {
    return 'reviewed'
  }

  if (status === 'reviewed') {
    return 'actioned'
  }

  return status
}

function statusActionLabel(status: ResponseStatus): string {
  if (status === 'new') {
    return 'Mark reviewed'
  }

  if (status === 'reviewed') {
    return 'Mark actioned'
  }

  return 'Actioned'
}

function ResponseMetric({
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
    <div className="diary-response-metric">
      <span className="diary-response-metric-icon" aria-hidden="true">
        <WuIcon icon={icon} style={{ fontSize: 18 }} />
      </span>
      <span className="diary-response-metric-value">{value}</span>
      <span className="diary-response-metric-label">{label}</span>
      <span className="diary-response-metric-detail">{detail}</span>
    </div>
  )
}

function ResponsePanel({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="diary-response-panel" aria-label={title}>
      <div className="diary-response-panel-header">
        <h3>{title}</h3>
      </div>
      {children}
    </section>
  )
}

type SelectOption = { value: string; label: string }

const SELECT_ACCESSOR = { value: 'value', label: 'label' }

function ResponseSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
}) {
  const selected =
    options.find((option) => option.value === value) ?? options[0]

  return (
    <div className="diary-response-select">
      <WuSelect<SelectOption>
        data={options}
        accessorKey={SELECT_ACCESSOR}
        value={selected}
        onSelect={(selection) => {
          const item = Array.isArray(selection) ? selection[0] : selection
          if (item) {
            onChange(item.value)
          }
        }}
        variant="outlined"
        aria-label={label}
      />
    </div>
  )
}

function SignalMix({
  responses,
  activeSignal,
  onSelectSignal,
}: {
  responses: AnalyzedResponse[]
  activeSignal: AnalyzedResponseFilters['signal']
  onSelectSignal: (signal: ResponseSignal) => void
}) {
  const counts = getAnalyzedResponseSignalCounts(responses)
  const maxCount = Math.max(...counts.map((item) => item.count), 1)

  return (
    <div className="diary-response-signal-list">
      {counts.map(({ signal, count }) => (
        <button
          key={signal}
          type="button"
          className={`diary-response-signal-row${
            activeSignal === signal ? ' is-active' : ''
          }${count === 0 ? ' is-empty' : ''}`}
          onClick={() => onSelectSignal(signal)}
          aria-pressed={activeSignal === signal}
        >
          <span className="diary-response-signal-name">
            <WuIcon
              icon={SIGNAL_ICONS[signal]}
              aria-hidden="true"
              style={{ fontSize: 15 }}
            />
            {RESPONSE_SIGNAL_LABELS[signal]}
          </span>
          <span className="diary-response-signal-track" aria-hidden="true">
            <span style={{ width: `${(count / maxCount) * 100}%` }} />
          </span>
          <span className="diary-response-signal-count">{count}</span>
        </button>
      ))}
    </div>
  )
}

function ThemeRows({
  themes,
  activeTheme,
  onSelectTheme,
}: {
  themes: AnalyzedResponseThemeCount[]
  activeTheme: string
  onSelectTheme: (theme: string) => void
}) {
  const maxCount = Math.max(...themes.map((theme) => theme.count), 1)

  if (themes.length === 0) {
    return <p className="diary-response-empty-copy">No themes in this view.</p>
  }

  return (
    <div className="diary-response-signal-list">
      {themes.slice(0, 5).map((theme) => (
        <button
          key={theme.theme}
          type="button"
          className={`diary-response-signal-row${
            activeTheme === theme.theme ? ' is-active' : ''
          }`}
          onClick={() => onSelectTheme(theme.theme)}
          aria-pressed={activeTheme === theme.theme}
        >
          <span className="diary-response-signal-name">{theme.theme}</span>
          <span className="diary-response-signal-track" aria-hidden="true">
            <span style={{ width: `${(theme.count / maxCount) * 100}%` }} />
          </span>
          <span className="diary-response-signal-count">{theme.count}</span>
        </button>
      ))}
    </div>
  )
}

function AttentionList({
  responses,
  onSelect,
}: {
  responses: AnalyzedResponse[]
  onSelect: (id: string) => void
}) {
  const attention = responses.filter(needsAttention).slice(0, 4)

  if (attention.length === 0) {
    return <p className="diary-response-empty-copy">Nothing needs attention.</p>
  }

  return (
    <div className="diary-response-attention-list">
      {attention.map((response) => (
        <button
          key={response.id}
          type="button"
          className="diary-response-attention-row"
          onClick={() => onSelect(response.id)}
        >
          <span
            className={`diary-response-attention-icon is-${response.signal}`}
            aria-hidden="true"
          >
            <WuIcon icon={SIGNAL_ICONS[response.signal]} style={{ fontSize: 15 }} />
          </span>
          <span className="diary-response-attention-body">
            <strong>{response.participantName}</strong>
            <span>{response.summary}</span>
          </span>
          <WuIcon
            icon="wm-chevron-right"
            aria-hidden="true"
            style={{ fontSize: 16, color: '#98a2b2' }}
          />
        </button>
      ))}
    </div>
  )
}

function ActivitySignal({ responses }: { responses: AnalyzedResponse[] }) {
  const activity = getAnalyzedResponseActivity(responses)
  const maxResponses = Math.max(
    ...activity.map((point) => point.responses),
    1,
  )

  return (
    <div
      className="diary-response-activity"
      aria-label="Responses analyzed over the last 7 days"
    >
      {activity.map((point) => (
        <div className="diary-response-activity-day" key={point.label}>
          <div className="diary-response-activity-bar-wrap">
            <span
              className="diary-response-activity-bar"
              style={{
                height: `${Math.max((point.responses / maxResponses) * 100, 4)}%`,
              }}
              title={`${point.responses} responses`}
            />
          </div>
          <span>{point.label}</span>
          <strong>{point.responses}</strong>
        </div>
      ))}
    </div>
  )
}

function ResponseSpotlight({
  response,
  status,
  onOpenRaw,
  onSaveQuote,
  onOpenClip,
  onCycleStatus,
}: {
  response: AnalyzedResponse
  status: ResponseStatus
  onOpenRaw: () => void
  onSaveQuote: () => void
  onOpenClip: () => void
  onCycleStatus: () => void
}) {
  const segment = participantSegment(response.participantName)

  return (
    <div className="diary-response-spotlight">
      <div className="diary-response-spotlight-tags">
        <span className={`diary-response-signal is-${response.signal}`}>
          <WuIcon icon={SIGNAL_ICONS[response.signal]} style={{ fontSize: 13 }} />
          {RESPONSE_SIGNAL_LABELS[response.signal]}
        </span>
        <span className={`diary-response-sentiment is-${response.sentiment}`}>
          {SENTIMENT_LABELS[response.sentiment]}
        </span>
        <span className="diary-response-type">
          <WuIcon
            icon={RESPONSE_TYPE_ICONS[response.responseType]}
            style={{ fontSize: 13 }}
          />
          {RESPONSE_TYPE_LABELS[response.responseType]}
        </span>
        <span className={`diary-response-status is-${status}`}>
          {RESPONSE_STATUS_LABELS[status]}
        </span>
      </div>

      <h4 className="diary-response-spotlight-summary">{response.summary}</h4>

      <div className="diary-response-spotlight-person">
        <WuAvatar
          size="sm"
          fallback={getParticipantInitials(response.participantName)}
        />
        <span>{response.participantName}</span>
        {segment && (
          <>
            <span aria-hidden="true">·</span>
            <span>{segment}</span>
          </>
        )}
        <span aria-hidden="true">·</span>
        <span>Responded {formatAnalyzedResponseTime(response.respondedAt)}</span>
        <span aria-hidden="true">·</span>
        <span>Analyzed {formatAnalyzedResponseTime(response.analyzedAt)}</span>
      </div>

      <div className="diary-response-spotlight-context">
        <span>
          <WuIcon icon={response.taskIcon} style={{ fontSize: 14 }} />
          {response.quest} · {response.task}
        </span>
        {response.themes.map((theme) => (
          <span key={theme}>{theme}</span>
        ))}
      </div>

      <div className="diary-response-confidence" aria-label={`Analysis confidence ${response.confidence}%`}>
        <div className="diary-response-confidence-track" aria-hidden="true">
          <span style={{ width: `${response.confidence}%` }} />
        </div>
        <span className="diary-response-confidence-label">
          {response.confidence}% confidence
        </span>
      </div>

      <div className="diary-response-spotlight-section">
        <h5>Processed findings</h5>
        <ul>
          {response.findings.map((finding) => (
            <li key={finding}>
              <WuIcon icon="wm-check-circle" style={{ fontSize: 15 }} />
              <span>{finding}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="diary-response-spotlight-section">
        <h5>Raw evidence</h5>
        <blockquote className="diary-response-spotlight-raw">
          {response.rawExcerpt}
        </blockquote>
      </div>

      <div className="diary-response-spotlight-keywords" aria-label="Keywords">
        {response.keywords.slice(0, 5).map((keyword) => (
          <span key={keyword}>#{keyword.replace(/\s+/g, '-')}</span>
        ))}
      </div>

      <div className="diary-response-spotlight-actions">
        <WuButton
          size="sm"
          variant="secondary"
          Icon={<WuIcon icon="wm-open-in-new" />}
          onClick={onOpenRaw}
        >
          Open raw
        </WuButton>
        <WuButton
          size="sm"
          variant="secondary"
          Icon={<WuIcon icon="wm-format-quote" />}
          onClick={onSaveQuote}
        >
          Save quote
        </WuButton>
        {response.sourceReelId && (
          <WuButton
            size="sm"
            variant="secondary"
            Icon={<WuIcon icon="wm-videocam" />}
            onClick={onOpenClip}
          >
            Open clip
          </WuButton>
        )}
        <WuButton
          size="sm"
          variant={status === 'new' ? 'primary' : 'secondary'}
          Icon={<WuIcon icon="wm-check-circle" />}
          onClick={onCycleStatus}
          disabled={status === 'actioned'}
        >
          {statusActionLabel(status)}
        </WuButton>
      </div>
    </div>
  )
}

function ResponseCard({
  response,
  status,
  selected,
  onDeepDive,
  onOpenRaw,
  onSaveQuote,
  onCycleStatus,
}: {
  response: AnalyzedResponse
  status: ResponseStatus
  selected: boolean
  onDeepDive: () => void
  onOpenRaw: () => void
  onSaveQuote: () => void
  onCycleStatus: () => void
}) {
  const segment = participantSegment(response.participantName)

  return (
    <article
      className={`diary-response-card${selected ? ' is-selected' : ''}`}
      aria-label={`Analyzed response from ${response.participantName}`}
    >
      <div className="diary-response-card-top">
        <span className={`diary-response-signal is-${response.signal}`}>
          <WuIcon icon={SIGNAL_ICONS[response.signal]} style={{ fontSize: 13 }} />
          {RESPONSE_SIGNAL_LABELS[response.signal]}
        </span>
        <span className={`diary-response-sentiment is-${response.sentiment}`}>
          {SENTIMENT_LABELS[response.sentiment]}
        </span>
        <span className="diary-response-type">
          <WuIcon
            icon={RESPONSE_TYPE_ICONS[response.responseType]}
            style={{ fontSize: 13 }}
          />
          {RESPONSE_TYPE_LABELS[response.responseType]}
        </span>
        <span className="diary-response-confidence-mini">
          {response.confidence}%
        </span>
        <span className={`diary-response-status is-${status}`}>
          {RESPONSE_STATUS_LABELS[status]}
        </span>
      </div>

      <h3 className="diary-response-summary">{response.summary}</h3>

      <div className="diary-response-meta">
        <WuAvatar
          size="sm"
          fallback={getParticipantInitials(response.participantName)}
        />
        <span className="diary-response-person">
          <span>{response.participantName}</span>
          <span>
            {response.quest} · {response.task}
            {segment ? ` · ${segment}` : ''}
          </span>
        </span>
        <time className="diary-response-time">
          {formatAnalyzedResponseTime(response.analyzedAt)}
        </time>
      </div>

      <div className="diary-response-evidence">
        <span className="diary-response-evidence-label">Raw response</span>
        <blockquote>{response.rawExcerpt}</blockquote>
      </div>

      <div className="diary-response-findings">
        {response.findings.slice(0, 3).map((finding) => (
          <span key={finding}>
            <WuIcon icon="wm-check-circle" style={{ fontSize: 14 }} />
            {finding}
          </span>
        ))}
      </div>

      <div className="diary-response-tags">
        {response.themes.map((theme) => (
          <span key={theme}>{theme}</span>
        ))}
      </div>

      <div className="diary-response-actions">
        <button
          type="button"
          className="diary-response-action is-primary"
          onClick={onDeepDive}
        >
          Deep dive
          <WuIcon icon="wm-query-stats" style={{ fontSize: 15 }} />
        </button>
        <button
          type="button"
          className="diary-response-action"
          onClick={onOpenRaw}
        >
          Raw
          <WuIcon icon="wm-open-in-new" style={{ fontSize: 15 }} />
        </button>
        <button
          type="button"
          className="diary-response-action"
          onClick={onSaveQuote}
        >
          Quote
          <WuIcon icon="wm-format-quote" style={{ fontSize: 15 }} />
        </button>
        <button
          type="button"
          className={`diary-response-action is-status is-${status}`}
          onClick={onCycleStatus}
          disabled={status === 'actioned'}
        >
          {statusActionLabel(status)}
          <WuIcon icon="wm-check-circle" style={{ fontSize: 15 }} />
        </button>
      </div>
    </article>
  )
}

export function DiaryResponseInsights() {
  const [filters, setFilters] = useState<AnalyzedResponseFilters>(
    DEFAULT_ANALYZED_RESPONSE_FILTERS,
  )
  const [statuses, setStatuses] = useState<Record<string, ResponseStatus>>(() =>
    Object.fromEntries(
      ANALYZED_RESPONSES.map((response) => [response.id, response.status]),
    ),
  )
  const [selectedId, setSelectedId] = useState(ANALYZED_RESPONSES[0].id)

  const visibleResponses = useMemo(
    () =>
      filterAnalyzedResponses(ANALYZED_RESPONSES, filters).map((response) => ({
        ...response,
        status: statuses[response.id] ?? response.status,
      })),
    [filters, statuses],
  )
  const stats = useMemo(
    () => getAnalyzedResponseStats(visibleResponses),
    [visibleResponses],
  )
  const questOptions = useMemo(
    () => getAnalyzedResponseQuestOptions(ANALYZED_RESPONSES),
    [],
  )
  const themeOptions = useMemo(
    () => getAnalyzedResponseThemeOptions(ANALYZED_RESPONSES),
    [],
  )
  const activity = useMemo(
    () => getAnalyzedResponseActivity(visibleResponses),
    [visibleResponses],
  )
  const selectedResponse =
    visibleResponses.find((response) => response.id === selectedId) ??
    visibleResponses[0]

  const filtered = hasActiveFilters(filters)

  const updateFilter = <Key extends keyof AnalyzedResponseFilters>(
    key: Key,
    value: AnalyzedResponseFilters[Key],
  ) => {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  const clearFilters = () => setFilters(DEFAULT_ANALYZED_RESPONSE_FILTERS)

  const selectTheme = (theme: string) => {
    updateFilter('theme', filters.theme === theme ? 'all' : theme)
  }

  const selectSignal = (signal: ResponseSignal) => {
    updateFilter('signal', filters.signal === signal ? 'all' : signal)
  }

  const selectAttention = (id: string) => {
    setSelectedId(id)
    document
      .querySelector('.diary-response-rail')
      ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }

  const deepDive = (response: AnalyzedResponse) => {
    setSelectedId(response.id)
    document
      .querySelector('.diary-response-rail')
      ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }

  const openRaw = (response: AnalyzedResponse) => {
    console.log('open raw response', response.rawResponseId ?? response.id)
  }

  const saveQuote = (response: AnalyzedResponse) => {
    console.log('save analyzed response as quote', response.id)
  }

  const openClip = (response: AnalyzedResponse) => {
    if (response.sourceReelId) {
      console.log('open source reel', response.sourceReelId)
    }
  }

  const cycleStatus = (response: AnalyzedResponse) => {
    const current = statuses[response.id] ?? response.status
    const next = nextStatus(current)

    if (next === current) {
      return
    }

    setStatuses((currentStatuses) => ({
      ...currentStatuses,
      [response.id]: next,
    }))
  }

  return (
    <div className="diary-response-insights">
      <div className="diary-response-heading">
        <div className="diary-response-heading-copy">
          <span className="diary-response-eyebrow">
            <WuIcon icon="wm-analytics" aria-hidden="true" />
            Processed layer
          </span>
          <h2>Responses</h2>
          <p>
            This is the analyzed view above the raw Responses feed. Raw entries
            stay untouched; here each response is summarized, tagged, scored,
            and linked back to evidence for researcher review.
          </p>
        </div>

        <div className="diary-response-heading-actions">
          <WuButton
            variant="secondary"
            Icon={<WuIcon icon="wm-heap-snapshot-thumbnail" />}
            onClick={() => console.log('open raw responses feed')}
          >
            Open raw feed
          </WuButton>
          <WuButton
            variant="primary"
            Icon={<WuIcon icon="wm-auto-awesome" />}
            onClick={() => console.log('rerun response analysis')}
          >
            Run analysis
          </WuButton>
        </div>
      </div>

      <div
        className="diary-response-metrics"
        aria-label="Analyzed response summary"
      >
        <ResponseMetric
          icon="wm-analytics"
          value={stats.responseCount}
          label="Responses analyzed"
          detail={`${ANALYZED_RESPONSES.length} processed`}
        />
        <ResponseMetric
          icon="wm-group"
          value={stats.participantCount}
          label="Participants"
          detail="unique voices"
        />
        <ResponseMetric
          icon="wm-label"
          value={stats.themeCount}
          label="Themes surfaced"
          detail="across current view"
        />
        <ResponseMetric
          icon="wm-warning"
          value={stats.attentionCount}
          label="Needs attention"
          detail="anomalies & follow-ups"
        />
      </div>

      <div className="diary-response-controls">
        <div className="diary-response-search">
          <WuInput
            variant="outlined"
            Icon={<WuIcon icon="wm-search" />}
            placeholder="Search summaries, findings, themes, or raw excerpts"
            value={filters.query}
            onChange={(event) =>
              updateFilter('query', event.target.value)
            }
            aria-label="Search analyzed responses"
          />
        </div>

        <div className="diary-response-filters">
          <ResponseSelect
            label="Filter by signal"
            value={filters.signal}
            options={RESPONSE_SIGNAL_OPTIONS}
            onChange={(value) =>
              updateFilter('signal', value as AnalyzedResponseFilters['signal'])
            }
          />
          <ResponseSelect
            label="Filter by sentiment"
            value={filters.sentiment}
            options={RESPONSE_SENTIMENT_OPTIONS}
            onChange={(value) =>
              updateFilter(
                'sentiment',
                value as AnalyzedResponseFilters['sentiment'],
              )
            }
          />
          <ResponseSelect
            label="Filter by quest"
            value={filters.quest}
            options={[
              { value: 'all', label: 'All quests' },
              ...questOptions.map((quest) => ({ value: quest, label: quest })),
            ]}
            onChange={(value) => updateFilter('quest', value)}
          />
          <ResponseSelect
            label="Filter by theme"
            value={filters.theme}
            options={[
              { value: 'all', label: 'All themes' },
              ...themeOptions.map((theme) => ({
                value: theme,
                label: theme,
              })),
            ]}
            onChange={(value) => updateFilter('theme', value)}
          />
          <ResponseSelect
            label="Sort responses"
            value={filters.sort}
            options={RESPONSE_SORT_OPTIONS}
            onChange={(value) =>
              updateFilter('sort', value as ResponseSort)
            }
          />
        </div>

        <span className="diary-response-result-count" aria-live="polite">
          {visibleResponses.length} of {ANALYZED_RESPONSES.length} analyzed
        </span>
      </div>

      <div className="diary-response-layout">
        <section
          className="diary-response-feed"
          aria-label="Analyzed response feed"
        >
          {visibleResponses.length > 0 ? (
            <div className="diary-response-feed-list">
              {visibleResponses.map((response) => (
                <ResponseCard
                  key={response.id}
                  response={response}
                  status={response.status}
                  selected={response.id === selectedResponse?.id}
                  onDeepDive={() => deepDive(response)}
                  onOpenRaw={() => openRaw(response)}
                  onSaveQuote={() => saveQuote(response)}
                  onCycleStatus={() => cycleStatus(response)}
                />
              ))}
            </div>
          ) : (
            <div className="diary-response-empty" role="status">
              <span className="diary-response-empty-icon" aria-hidden="true">
                <WuIcon icon="wm-analytics" style={{ fontSize: 28 }} />
              </span>
              <h3>No analyzed responses match these filters</h3>
              <p>
                Try a broader search or clear the filters to return to the full
                processed feed.
              </p>
              {filtered && (
                <WuButton
                  size="sm"
                  variant="secondary"
                  onClick={clearFilters}
                >
                  Clear filters
                </WuButton>
              )}
            </div>
          )}
        </section>

        <aside className="diary-response-rail" aria-label="Response analysis">
          <ResponsePanel title="Signal mix">
            <SignalMix
              responses={visibleResponses}
              activeSignal={filters.signal}
              onSelectSignal={selectSignal}
            />
          </ResponsePanel>

          <ResponsePanel title="Top themes">
            <ThemeRows
              themes={getAnalyzedResponseThemeCounts(visibleResponses)}
              activeTheme={filters.theme}
              onSelectTheme={selectTheme}
            />
          </ResponsePanel>

          <ResponsePanel title="Needs attention">
            <AttentionList
              responses={visibleResponses}
              onSelect={selectAttention}
            />
          </ResponsePanel>

          <ResponsePanel title="Response spotlight">
            {selectedResponse ? (
              <ResponseSpotlight
                response={selectedResponse}
                status={selectedResponse.status}
                onOpenRaw={() => openRaw(selectedResponse)}
                onSaveQuote={() => saveQuote(selectedResponse)}
                onOpenClip={() => openClip(selectedResponse)}
                onCycleStatus={() => cycleStatus(selectedResponse)}
              />
            ) : (
              <p className="diary-response-empty-copy">
                No response is selected in this view.
              </p>
            )}
          </ResponsePanel>

          <ResponsePanel title="Processing cadence">
            <ActivitySignal responses={visibleResponses} />
            <p className="diary-response-activity-note">
              {activity.reduce((total, point) => total + point.responses, 0)}{' '}
              responses analyzed in the last 7 days
            </p>
          </ResponsePanel>
        </aside>
      </div>
    </div>
  )
}
