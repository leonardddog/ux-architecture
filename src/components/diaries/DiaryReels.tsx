import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  WuAvatar,
  WuButton,
  WuIcon,
  WuInput,
  WuLightbox,
  WuSelect,
} from '@npm-questionpro/wick-ui-lib'
import type { IWuIcons } from '@npm-questionpro/wick-ui-lib'
import {
  DEFAULT_REEL_FILTERS,
  REELS,
  REEL_SENTIMENT_OPTIONS,
  REEL_SORT_OPTIONS,
  REEL_SOURCE_OPTIONS,
  filterReels,
  formatReelTime,
  getReelActivity,
  getReelSentimentCounts,
  getReelStats,
  getReelThemeCounts,
  getReelThemeOptions,
} from '../../data/diaryReels'
import type {
  DiaryReel,
  ReelFilters,
  ReelSentiment,
  ReelSentimentFilter,
  ReelSort,
  ReelSourceFilter,
} from '../../data/diaryReels'
import { SENTIMENT_COLORS } from '../../data/diaryAnalytics'
import { getParticipantInitials } from '../../data/diaryParticipants'

const SENTIMENT_LABELS: Record<ReelSentiment, string> = {
  positive: 'Positive',
  neutral: 'Neutral',
  negative: 'Negative',
}

function sourceLabel(source: DiaryReel['source']): string {
  return source === 'response' ? 'Saved response' : 'Direct upload'
}

function hasActiveFilters(filters: ReelFilters): boolean {
  return (
    filters.query.trim() !== '' ||
    filters.source !== DEFAULT_REEL_FILTERS.source ||
    filters.sentiment !== DEFAULT_REEL_FILTERS.sentiment ||
    filters.theme !== DEFAULT_REEL_FILTERS.theme ||
    filters.sort !== DEFAULT_REEL_FILTERS.sort
  )
}

function ReelMetric({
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
    <div className="diary-reels-metric">
      <span className="diary-reels-metric-icon" aria-hidden="true">
        <WuIcon icon={icon} style={{ fontSize: 18 }} />
      </span>
      <span className="diary-reels-metric-value">{value}</span>
      <span className="diary-reels-metric-label">{label}</span>
      <span className="diary-reels-metric-detail">{detail}</span>
    </div>
  )
}

function ReelPanel({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="diary-reels-panel" aria-label={title}>
      <div className="diary-reels-panel-header">
        <h3>{title}</h3>
      </div>
      {children}
    </section>
  )
}

type SelectOption = { value: string; label: string }

const SELECT_ACCESSOR = { value: 'value', label: 'label' }

function ReelSelect({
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
    <div className="diary-reels-select">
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

function SentimentSignal({ reels }: { reels: DiaryReel[] }) {
  const counts = getReelSentimentCounts(reels)

  return (
    <div className="diary-reels-signal">
      <div
        className="diary-reels-sentiment-bar"
        role="img"
        aria-label={counts
          .map(
            ({ sentiment, count, percent }) =>
              `${SENTIMENT_LABELS[sentiment]}: ${count} clips, ${percent}%`,
          )
          .join(', ')}
      >
        {counts.map(({ sentiment, percent }) => (
          <span
            key={sentiment}
            style={{
              width: `${percent}%`,
              background: SENTIMENT_COLORS[sentiment],
            }}
          />
        ))}
      </div>

      <div className="diary-reels-sentiment-legend">
        {counts.map(({ sentiment, count, percent }) => (
          <span className="diary-reels-sentiment-item" key={sentiment}>
            <span
              className="diary-reels-sentiment-dot"
              style={{ background: SENTIMENT_COLORS[sentiment] }}
              aria-hidden="true"
            />
            <span>{SENTIMENT_LABELS[sentiment]}</span>
            <strong>{count}</strong>
            <span className="diary-reels-sentiment-percent">{percent}%</span>
          </span>
        ))}
      </div>
    </div>
  )
}

function ThemeSignals({
  reels,
  activeTheme,
  onSelectTheme,
}: {
  reels: DiaryReel[]
  activeTheme: string
  onSelectTheme: (theme: string) => void
}) {
  const themes = getReelThemeCounts(reels).slice(0, 5)
  const maxCount = Math.max(...themes.map((theme) => theme.count), 1)

  if (themes.length === 0) {
    return <p className="diary-reels-empty-copy">No themes in this view.</p>
  }

  return (
    <div className="diary-reels-theme-list">
      {themes.map((theme) => (
        <button
          key={theme.theme}
          type="button"
          className={`diary-reels-theme-row${
            activeTheme === theme.theme ? ' is-active' : ''
          }`}
          onClick={() => onSelectTheme(theme.theme)}
          aria-pressed={activeTheme === theme.theme}
        >
          <span className="diary-reels-theme-name">{theme.theme}</span>
          <span className="diary-reels-theme-track" aria-hidden="true">
            <span
              style={{ width: `${(theme.count / maxCount) * 100}%` }}
            />
          </span>
          <span className="diary-reels-theme-count">{theme.count}</span>
        </button>
      ))}
    </div>
  )
}

function ActivitySignal({ reels }: { reels: DiaryReel[] }) {
  const activity = getReelActivity(reels)
  const maxClips = Math.max(...activity.map((point) => point.clips), 1)

  return (
    <div className="diary-reels-activity" aria-label="Clips added over the last 7 days">
      {activity.map((point) => (
        <div className="diary-reels-activity-day" key={point.label}>
          <div className="diary-reels-activity-bar-wrap">
            <span
              className="diary-reels-activity-bar"
              style={{ height: `${Math.max((point.clips / maxClips) * 100, 4)}%` }}
              title={`${point.clips} clips`}
            />
          </div>
          <span>{point.label}</span>
          <strong>{point.clips}</strong>
        </div>
      ))}
    </div>
  )
}

function Spotlight({
  reel,
  bookmarked,
  onToggleBookmark,
  onWatch,
}: {
  reel: DiaryReel
  bookmarked: boolean
  onToggleBookmark: () => void
  onWatch: () => void
}) {
  return (
    <div className="diary-reels-spotlight">
      <button
        type="button"
        className="diary-reels-spotlight-media"
        onClick={onWatch}
        aria-label={`Play ${reel.title}`}
      >
        <img src={reel.poster} alt="" />
        <span className="diary-reels-spotlight-scrim" aria-hidden="true" />
        <span className="diary-reels-spotlight-play" aria-hidden="true">
          <WuIcon icon="wm-play-arrow" style={{ fontSize: 24 }} />
        </span>
        <span className="diary-reels-spotlight-duration">{reel.duration}</span>
      </button>

      <div className="diary-reels-spotlight-body">
        <div className="diary-reels-spotlight-title-row">
          <h4>{reel.title}</h4>
          <button
            type="button"
            className={`diary-reels-bookmark${bookmarked ? ' is-bookmarked' : ''}`}
            aria-pressed={bookmarked}
            aria-label={
              bookmarked ? 'Remove clip from bookmarks' : 'Bookmark clip'
            }
            onClick={onToggleBookmark}
          >
            <WuIcon
              icon={bookmarked ? 'wm-bookmark-added' : 'wm-bookmark'}
              style={{ fontSize: 18 }}
            />
          </button>
        </div>

        <div className="diary-reels-spotlight-person">
          <WuAvatar
            size="sm"
            fallback={getParticipantInitials(reel.participantName)}
          />
          <span>{reel.participantName}</span>
          <span aria-hidden="true">·</span>
          <span>{formatReelTime(reel.createdAt)}</span>
        </div>

        <div className="diary-reels-spotlight-tags">
          <span>{sourceLabel(reel.source)}</span>
          {reel.quest && (
            <span className="diary-reels-spotlight-context">
              {reel.taskIcon && (
                <WuIcon icon={reel.taskIcon} style={{ fontSize: 14 }} />
              )}
              {reel.quest}
              {reel.task ? ` · ${reel.task}` : ''}
            </span>
          )}
          <span>{reel.theme}</span>
          <span className={`is-${reel.sentiment}`}>
            {SENTIMENT_LABELS[reel.sentiment]}
          </span>
        </div>

        <p className="diary-reels-spotlight-caption">{reel.caption}</p>

        <blockquote className="diary-reels-spotlight-quote">
          {reel.transcript[0]}
        </blockquote>

        <div className="diary-reels-spotlight-keywords" aria-label="Keywords">
          {reel.keywords.slice(0, 4).map((keyword) => (
            <span key={keyword}>#{keyword.replace(/\s+/g, '-')}</span>
          ))}
        </div>

        <div className="diary-reels-spotlight-stats">
          <span>
            <strong>{reel.watchPercent}%</strong> watched
          </span>
          <span>
            <strong>{reel.retentionScore}%</strong> retention
          </span>
          <span>
            <strong>{reel.duration}</strong> length
          </span>
        </div>

        <div className="diary-reels-spotlight-actions">
          <WuButton
            size="sm"
            variant="primary"
            Icon={<WuIcon icon="wm-play-arrow" />}
            onClick={onWatch}
          >
            Watch clip
          </WuButton>
          <WuButton
            size="sm"
            variant="secondary"
            Icon={<WuIcon icon="wm-format-quote" />}
            onClick={() => console.log('save reel quote', reel.id)}
          >
            Save quote
          </WuButton>
        </div>
      </div>
    </div>
  )
}

function ReelCard({
  reel,
  selected,
  bookmarked,
  onWatch,
  onAnalyze,
  onToggleBookmark,
}: {
  reel: DiaryReel
  selected: boolean
  bookmarked: boolean
  onWatch: () => void
  onAnalyze: () => void
  onToggleBookmark: () => void
}) {
  return (
    <article
      className={`diary-reel-card${selected ? ' is-selected' : ''}`}
      aria-label={reel.title}
    >
      <button
        type="button"
        className="diary-reel-thumb"
        onClick={onWatch}
        aria-label={`Play ${reel.title} by ${reel.participantName}`}
      >
        <img src={reel.poster} alt="" loading="lazy" />
        <span className="diary-reel-thumb-scrim" aria-hidden="true" />
        <span className="diary-reel-source">{sourceLabel(reel.source)}</span>
        {reel.isNew && <span className="diary-reel-new">New</span>}
        <span className="diary-reel-duration">
          <WuIcon icon="wm-timer" style={{ fontSize: 14 }} />
          {reel.duration}
        </span>
        <span className="diary-reel-play" aria-hidden="true">
          <WuIcon icon="wm-play-arrow" style={{ fontSize: 28 }} />
        </span>
        <span
          className="diary-reel-watch-track"
          aria-hidden="true"
        >
          <span style={{ width: `${reel.watchPercent}%` }} />
        </span>
      </button>

      <div className="diary-reel-card-body">
        <div className="diary-reel-title-row">
          <h3>{reel.title}</h3>
          <button
            type="button"
            className={`diary-reels-bookmark diary-reel-bookmark${
              bookmarked ? ' is-bookmarked' : ''
            }`}
            aria-pressed={bookmarked}
            aria-label={
              bookmarked ? 'Remove clip from bookmarks' : 'Bookmark clip'
            }
            onClick={onToggleBookmark}
          >
            <WuIcon
              icon={bookmarked ? 'wm-bookmark-added' : 'wm-bookmark'}
              style={{ fontSize: 18 }}
            />
          </button>
        </div>

        <p className="diary-reel-meta">
          {reel.participantName} · {formatReelTime(reel.createdAt)}
        </p>

        <div className="diary-reel-tags">
          <span className="diary-reel-tag">{reel.theme}</span>
          <span className={`diary-reel-sentiment is-${reel.sentiment}`}>
            {SENTIMENT_LABELS[reel.sentiment]}
          </span>
        </div>

        <div className="diary-reel-actions">
          <span className="diary-reel-watch">
            <WuIcon icon="wm-visibility" style={{ fontSize: 16 }} />
            {reel.watchPercent}% watched
          </span>
          <button
            type="button"
            className="diary-reel-analyze"
            onClick={() => {
              onAnalyze()
              document
                .querySelector('.diary-reels-rail')
                ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
            }}
          >
            Analyze
            <WuIcon icon="wm-query-stats" style={{ fontSize: 16 }} />
          </button>
        </div>
      </div>
    </article>
  )
}

export function DiaryReels() {
  const [filters, setFilters] = useState<ReelFilters>(DEFAULT_REEL_FILTERS)
  const [bookmarks, setBookmarks] = useState<Set<string>>(
    () => new Set(['prototype-first-look', 'onboarding-stuck-point']),
  )
  const [selectedId, setSelectedId] = useState(REELS[0].id)
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const visibleReels = useMemo(
    () => filterReels(REELS, filters),
    [filters],
  )
  const stats = useMemo(() => getReelStats(visibleReels), [visibleReels])
  const themeOptions = useMemo(() => getReelThemeOptions(REELS), [])
  const activity = useMemo(() => getReelActivity(visibleReels), [visibleReels])
  const selectedReel =
    visibleReels.find((reel) => reel.id === selectedId) ?? visibleReels[0]

  const filtered = hasActiveFilters(filters)

  const updateFilter = <Key extends keyof ReelFilters>(
    key: Key,
    value: ReelFilters[Key],
  ) => {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  const clearFilters = () => setFilters(DEFAULT_REEL_FILTERS)

  const selectTheme = (theme: string) => {
    updateFilter('theme', filters.theme === theme ? 'all' : theme)
  }

  const openReel = (index: number) => {
    const reel = visibleReels[index]
    if (!reel) {
      return
    }

    setSelectedId(reel.id)
    setLightboxIndex(index)
    setLightboxOpen(true)
  }

  const watchSelected = () => {
    if (!selectedReel) {
      return
    }

    const index = visibleReels.findIndex((reel) => reel.id === selectedReel.id)
    if (index >= 0) {
      openReel(index)
    }
  }

  const toggleBookmark = (reelId: string) => {
    setBookmarks((current) => {
      const next = new Set(current)
      if (next.has(reelId)) {
        next.delete(reelId)
      } else {
        next.add(reelId)
      }
      return next
    })
  }

  const lightboxItems = visibleReels.map((reel) => ({
    src: reel.video,
    type: 'video' as const,
    name: `${reel.title} — ${reel.participantName}`,
    alt: reel.caption,
    poster: reel.poster,
    meta: {
      Participant: reel.participantName,
      Source: sourceLabel(reel.source),
      Theme: reel.theme,
      Sentiment: SENTIMENT_LABELS[reel.sentiment],
      'Watch rate': `${reel.watchPercent}%`,
    },
  }))

  return (
    <div className="diary-reels">
      <div className="diary-reels-heading">
        <div className="diary-reels-heading-copy">
          <span className="diary-reels-eyebrow">
            <WuIcon icon="wm-video-library" aria-hidden="true" />
            Video intelligence
          </span>
          <h2>Reels</h2>
          <p>
            A living gallery of clips saved from responses and uploaded
            independently of quests or tasks. Use the signals to spot themes,
            sentiment shifts, and clips worth elevating into reports.
          </p>
        </div>

        <div className="diary-reels-heading-actions">
          <WuButton
            variant="secondary"
            Icon={<WuIcon icon="wm-insights" />}
            onClick={() => console.log('open reel trends report')}
          >
            Trends report
          </WuButton>
          <WuButton
            variant="primary"
            Icon={<WuIcon icon="wm-cloud-upload" />}
            onClick={() => console.log('request participant video')}
          >
            Request video
          </WuButton>
        </div>
      </div>

      <div
        className="diary-reels-metrics"
        aria-label="Reel analytics summary"
      >
        <ReelMetric
          icon="wm-video-library"
          value={stats.clipCount}
          label="Clips in view"
          detail={`${REELS.length} total saved`}
        />
        <ReelMetric
          icon="wm-group"
          value={stats.participantCount}
          label="Participants"
          detail="unique voices"
        />
        <ReelMetric
          icon="wm-timer"
          value={`${stats.watchMinutes}m`}
          label="Watch time"
          detail="estimated from clips"
        />
        <ReelMetric
          icon="wm-sentiment-satisfied"
          value={`${stats.positiveShare}%`}
          label="Positive sentiment"
          detail={`${stats.newCount} need review`}
        />
      </div>

      <div className="diary-reels-controls">
        <div className="diary-reels-search">
          <WuInput
            variant="outlined"
            Icon={<WuIcon icon="wm-search" />}
            placeholder="Search clips, people, themes, or transcript"
            value={filters.query}
            onChange={(event) =>
              updateFilter('query', event.target.value)
            }
            aria-label="Search reels"
          />
        </div>

        <div className="diary-reels-filters">
          <ReelSelect
            label="Filter by source"
            value={filters.source}
            options={REEL_SOURCE_OPTIONS}
            onChange={(value) =>
              updateFilter('source', value as ReelSourceFilter)
            }
          />
          <ReelSelect
            label="Filter by sentiment"
            value={filters.sentiment}
            options={REEL_SENTIMENT_OPTIONS}
            onChange={(value) =>
              updateFilter('sentiment', value as ReelSentimentFilter)
            }
          />
          <ReelSelect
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
          <ReelSelect
            label="Sort reels"
            value={filters.sort}
            options={REEL_SORT_OPTIONS}
            onChange={(value) => updateFilter('sort', value as ReelSort)}
          />
        </div>

        <span className="diary-reels-result-count" aria-live="polite">
          {visibleReels.length} of {REELS.length} clips
        </span>
      </div>

      <div className="diary-reels-layout">
        <section className="diary-reels-gallery" aria-label="Video gallery">
          {visibleReels.length > 0 ? (
            <div className="diary-reels-grid">
              {visibleReels.map((reel, index) => (
                <ReelCard
                  key={reel.id}
                  reel={reel}
                  selected={reel.id === selectedReel.id}
                  bookmarked={bookmarks.has(reel.id)}
                  onWatch={() => openReel(index)}
                  onAnalyze={() => setSelectedId(reel.id)}
                  onToggleBookmark={() => toggleBookmark(reel.id)}
                />
              ))}
            </div>
          ) : (
            <div className="diary-reels-empty" role="status">
              <span className="diary-reels-empty-icon" aria-hidden="true">
                <WuIcon icon="wm-video-library" style={{ fontSize: 28 }} />
              </span>
              <h3>No reels match these filters</h3>
              <p>
                Try a broader search or clear the filters to return to the full
                video gallery.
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

        <aside className="diary-reels-rail" aria-label="Reel analytics">
          <ReelPanel title="Sentiment signal">
            <SentimentSignal reels={visibleReels} />
          </ReelPanel>

          <ReelPanel title="Top themes">
            <ThemeSignals
              reels={visibleReels}
              activeTheme={filters.theme}
              onSelectTheme={selectTheme}
            />
          </ReelPanel>

          <ReelPanel title="Clip spotlight">
            {selectedReel ? (
              <Spotlight
                reel={selectedReel}
                bookmarked={bookmarks.has(selectedReel.id)}
                onToggleBookmark={() => toggleBookmark(selectedReel.id)}
                onWatch={watchSelected}
              />
            ) : (
              <p className="diary-reels-empty-copy">
                No clip is selected in this view.
              </p>
            )}
          </ReelPanel>

          <ReelPanel title="Clip cadence">
            <ActivitySignal reels={visibleReels} />
            <p className="diary-reels-activity-note">
              {activity.reduce((total, point) => total + point.clips, 0)} clips
              added in the last 7 days
            </p>
          </ReelPanel>
        </aside>
      </div>

      <WuLightbox
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        items={lightboxItems}
        index={lightboxIndex}
        onIndexChange={(index) => {
          setLightboxIndex(index)
          const reel = visibleReels[index]
          if (reel) {
            setSelectedId(reel.id)
          }
        }}
        id="diary-reels-lightbox"
        aria-label="Reel preview"
      />
    </div>
  )
}
