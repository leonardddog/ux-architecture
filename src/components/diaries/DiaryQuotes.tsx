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
import { SENTIMENT_COLORS } from '../../data/diaryAnalytics'
import {
  DIARY_PARTICIPANTS,
  getParticipantInitials,
} from '../../data/diaryParticipants'
import {
  DEFAULT_QUOTE_FILTERS,
  QUOTES,
  QUOTE_COLLECTION_OPTIONS,
  QUOTE_ORIGIN_OPTIONS,
  QUOTE_SENTIMENT_OPTIONS,
  QUOTE_SORT_OPTIONS,
  filterQuotes,
  formatQuoteTime,
  getQuoteActivity,
  getQuoteCollectionCounts,
  getQuoteSentimentCounts,
  getQuoteStats,
  getQuoteThemeCounts,
  getQuoteThemeOptions,
} from '../../data/diaryQuotes'
import type {
  DiaryQuote,
  QuoteCollection,
  QuoteFilters,
  QuoteOrigin,
  QuoteSentiment,
  QuoteSignalCount,
  QuoteSort,
} from '../../data/diaryQuotes'

const SENTIMENT_LABELS: Record<QuoteSentiment, string> = {
  positive: 'Positive',
  neutral: 'Neutral',
  negative: 'Negative',
}

const ORIGIN_LABELS: Record<QuoteOrigin, string> = {
  response: 'Text response',
  video: 'Video transcript',
  manual: 'Manual note',
}

function hasActiveFilters(filters: QuoteFilters): boolean {
  return (
    filters.query.trim() !== '' ||
    filters.origin !== DEFAULT_QUOTE_FILTERS.origin ||
    filters.sentiment !== DEFAULT_QUOTE_FILTERS.sentiment ||
    filters.theme !== DEFAULT_QUOTE_FILTERS.theme ||
    filters.collection !== DEFAULT_QUOTE_FILTERS.collection ||
    filters.sort !== DEFAULT_QUOTE_FILTERS.sort
  )
}

function participantSegment(name: string): string | undefined {
  return DIARY_PARTICIPANTS.find((participant) => participant.name === name)
    ?.segment
}

function QuoteMetric({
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
    <div className="diary-quotes-metric">
      <span className="diary-quotes-metric-icon" aria-hidden="true">
        <WuIcon icon={icon} style={{ fontSize: 18 }} />
      </span>
      <span className="diary-quotes-metric-value">{value}</span>
      <span className="diary-quotes-metric-label">{label}</span>
      <span className="diary-quotes-metric-detail">{detail}</span>
    </div>
  )
}

function QuotePanel({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="diary-quotes-panel" aria-label={title}>
      <div className="diary-quotes-panel-header">
        <h3>{title}</h3>
      </div>
      {children}
    </section>
  )
}

type SelectOption = { value: string; label: string }

const SELECT_ACCESSOR = { value: 'value', label: 'label' }

function QuoteSelect({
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
    <div className="diary-quotes-select">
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

function SentimentSignal({ quotes }: { quotes: DiaryQuote[] }) {
  const counts = getQuoteSentimentCounts(quotes)

  return (
    <div className="diary-quotes-signal">
      <div
        className="diary-quotes-sentiment-bar"
        role="img"
        aria-label={counts
          .map(
            ({ sentiment, count, percent }) =>
              `${SENTIMENT_LABELS[sentiment]}: ${count} quotes, ${percent}%`,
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

      <div className="diary-quotes-sentiment-legend">
        {counts.map(({ sentiment, count, percent }) => (
          <span className="diary-quotes-sentiment-item" key={sentiment}>
            <span
              className="diary-quotes-sentiment-dot"
              style={{ background: SENTIMENT_COLORS[sentiment] }}
              aria-hidden="true"
            />
            <span>{SENTIMENT_LABELS[sentiment]}</span>
            <strong>{count}</strong>
            <span className="diary-quotes-sentiment-percent">{percent}%</span>
          </span>
        ))}
      </div>
    </div>
  )
}

function SignalRows({
  items,
  activeLabel,
  onSelect,
}: {
  items: QuoteSignalCount[]
  activeLabel: string
  onSelect: (label: string) => void
}) {
  const maxCount = Math.max(...items.map((item) => item.count), 1)

  if (items.length === 0) {
    return <p className="diary-quotes-empty-copy">No signals in this view.</p>
  }

  return (
    <div className="diary-quotes-signal-list">
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          className={`diary-quotes-signal-row${
            activeLabel === item.label ? ' is-active' : ''
          }`}
          onClick={() => onSelect(item.label)}
          aria-pressed={activeLabel === item.label}
        >
          <span className="diary-quotes-signal-name">{item.label}</span>
          <span className="diary-quotes-signal-track" aria-hidden="true">
            <span style={{ width: `${(item.count / maxCount) * 100}%` }} />
          </span>
          <span className="diary-quotes-signal-count">{item.count}</span>
        </button>
      ))}
    </div>
  )
}

function ActivitySignal({ quotes }: { quotes: DiaryQuote[] }) {
  const activity = getQuoteActivity(quotes)
  const maxQuotes = Math.max(...activity.map((point) => point.quotes), 1)

  return (
    <div className="diary-quotes-activity" aria-label="Quotes saved over the last 7 days">
      {activity.map((point) => (
        <div className="diary-quotes-activity-day" key={point.label}>
          <div className="diary-quotes-activity-bar-wrap">
            <span
              className="diary-quotes-activity-bar"
              style={{
                height: `${Math.max((point.quotes / maxQuotes) * 100, 4)}%`,
              }}
              title={`${point.quotes} quotes`}
            />
          </div>
          <span>{point.label}</span>
          <strong>{point.quotes}</strong>
        </div>
      ))}
    </div>
  )
}

function QuoteSpotlight({
  quote,
  pinned,
  copied,
  onTogglePin,
  onCopy,
  onAddToReport,
  onOpenSource,
}: {
  quote: DiaryQuote
  pinned: boolean
  copied: boolean
  onTogglePin: () => void
  onCopy: () => void
  onAddToReport: () => void
  onOpenSource: () => void
}) {
  const segment = participantSegment(quote.participantName)

  return (
    <div className="diary-quotes-spotlight">
      <span className="diary-quotes-spotlight-mark" aria-hidden="true">
        <WuIcon icon="wm-format-quote" style={{ fontSize: 22 }} />
      </span>

      <blockquote className="diary-quotes-spotlight-quote">
        {quote.text}
      </blockquote>

      <div className="diary-quotes-spotlight-person">
        <WuAvatar
          size="sm"
          fallback={getParticipantInitials(quote.participantName)}
        />
        <span>{quote.participantName}</span>
        {segment && (
          <>
            <span aria-hidden="true">·</span>
            <span>{segment}</span>
          </>
        )}
        <span aria-hidden="true">·</span>
        <span>{formatQuoteTime(quote.savedAt)}</span>
      </div>

      <div className="diary-quotes-spotlight-tags">
        <span>{ORIGIN_LABELS[quote.origin]}</span>
        {quote.quest && (
          <span className="diary-quotes-spotlight-context">
            {quote.taskIcon && (
              <WuIcon icon={quote.taskIcon} style={{ fontSize: 14 }} />
            )}
            {quote.quest}
            {quote.task ? ` · ${quote.task}` : ''}
          </span>
        )}
        <span>{quote.theme}</span>
        <span className={`is-${quote.sentiment}`}>
          {SENTIMENT_LABELS[quote.sentiment]}
        </span>
        <span>{quote.collection}</span>
      </div>

      <p className="diary-quotes-spotlight-provenance">
        {quote.provenance} · Saved by {quote.savedBy}, {quote.savedByRole}
      </p>

      <div className="diary-quotes-spotlight-keywords" aria-label="Keywords">
        {quote.keywords.slice(0, 5).map((keyword) => (
          <span key={keyword}>#{keyword.replace(/\s+/g, '-')}</span>
        ))}
      </div>

      <div className="diary-quotes-spotlight-stats">
        <span>
          <strong>{quote.reportUses}</strong>{' '}
          {quote.reportUses === 1 ? 'report' : 'reports'}
        </span>
        <span>
          <strong>{quote.collection}</strong> collection
        </span>
        <span>
          <strong>{ORIGIN_LABELS[quote.origin]}</strong> source
        </span>
      </div>

      <div className="diary-quotes-spotlight-actions">
        <WuButton
          size="sm"
          variant="secondary"
          Icon={
            <WuIcon icon={copied ? 'wm-check' : 'wm-content-copy'} />
          }
          onClick={onCopy}
        >
          {copied ? 'Copied' : 'Copy quote'}
        </WuButton>
        <WuButton
          size="sm"
          variant="secondary"
          Icon={<WuIcon icon="wm-playlist-add-check" />}
          onClick={onAddToReport}
        >
          Add to report
        </WuButton>
        {quote.sourceReelId && (
          <WuButton
            size="sm"
            variant="secondary"
            Icon={<WuIcon icon="wm-open-in-new" />}
            onClick={onOpenSource}
          >
            Open clip
          </WuButton>
        )}
        <WuButton
          size="sm"
          variant={pinned ? 'primary' : 'secondary'}
          Icon={<WuIcon icon="wm-star" />}
          onClick={onTogglePin}
        >
          {pinned ? 'Pinned' : 'Pin quote'}
        </WuButton>
      </div>
    </div>
  )
}

function QuoteCard({
  quote,
  selected,
  pinned,
  copied,
  onSelect,
  onTogglePin,
  onCopy,
  onAddToReport,
}: {
  quote: DiaryQuote
  selected: boolean
  pinned: boolean
  copied: boolean
  onSelect: () => void
  onTogglePin: () => void
  onCopy: () => void
  onAddToReport: () => void
}) {
  return (
    <article
      className={`diary-quote-card${selected ? ' is-selected' : ''}`}
      aria-label={`Quote by ${quote.participantName}`}
    >
      <div className="diary-quote-card-top">
        <span className="diary-quote-mark" aria-hidden="true">
          <WuIcon icon="wm-format-quote" style={{ fontSize: 18 }} />
        </span>
        <div className="diary-quote-card-tags">
          <span className={`diary-quote-sentiment is-${quote.sentiment}`}>
            {SENTIMENT_LABELS[quote.sentiment]}
          </span>
          <span className="diary-quote-tag">{quote.theme}</span>
        </div>
        <button
          type="button"
          className={`diary-quotes-pin${pinned ? ' is-pinned' : ''}`}
          aria-pressed={pinned}
          aria-label={pinned ? 'Unpin quote' : 'Pin quote'}
          onClick={onTogglePin}
        >
          <WuIcon icon="wm-star" style={{ fontSize: 16 }} />
        </button>
      </div>

      <button
        type="button"
        className="diary-quote-text"
        onClick={onSelect}
        aria-label={`Preview quote by ${quote.participantName}`}
      >
        “{quote.text}”
      </button>

      <p className="diary-quote-provenance">
        {ORIGIN_LABELS[quote.origin]} · {quote.provenance}
      </p>

      <div className="diary-quote-card-footer">
        <WuAvatar
          size="sm"
          fallback={getParticipantInitials(quote.participantName)}
        />
        <span className="diary-quote-card-person">
          <span>{quote.participantName}</span>
          <span>{formatQuoteTime(quote.savedAt)}</span>
        </span>
        {quote.isNew && <span className="diary-quote-new">New</span>}
      </div>

      <div className="diary-quote-card-actions">
        <span className="diary-quote-uses">
          <WuIcon icon="wm-playlist-add-check" style={{ fontSize: 15 }} />
          {quote.reportUses} {quote.reportUses === 1 ? 'report' : 'reports'}
        </span>
        <button
          type="button"
          className="diary-quote-copy"
          onClick={onCopy}
          aria-label={copied ? 'Quote copied' : 'Copy quote'}
        >
          <WuIcon
            icon={copied ? 'wm-check' : 'wm-content-copy'}
            style={{ fontSize: 15 }}
          />
          {copied ? 'Copied' : 'Copy'}
        </button>
        <button
          type="button"
          className="diary-quote-use"
          onClick={onAddToReport}
        >
          <WuIcon icon="wm-add" style={{ fontSize: 15 }} />
          Use
        </button>
      </div>
    </article>
  )
}

export function DiaryQuotes() {
  const [filters, setFilters] = useState<QuoteFilters>(DEFAULT_QUOTE_FILTERS)
  const [pins, setPins] = useState<Set<string>>(
    () => new Set(QUOTES.filter((quote) => quote.pinned).map((quote) => quote.id)),
  )
  const [selectedId, setSelectedId] = useState(QUOTES[0].id)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const visibleQuotes = useMemo(
    () => filterQuotes(QUOTES, filters),
    [filters],
  )
  const stats = useMemo(() => getQuoteStats(visibleQuotes), [visibleQuotes])
  const themeOptions = useMemo(() => getQuoteThemeOptions(QUOTES), [])
  const activity = useMemo(() => getQuoteActivity(visibleQuotes), [visibleQuotes])
  const selectedQuote =
    visibleQuotes.find((quote) => quote.id === selectedId) ?? visibleQuotes[0]

  const filtered = hasActiveFilters(filters)

  const updateFilter = <Key extends keyof QuoteFilters>(
    key: Key,
    value: QuoteFilters[Key],
  ) => {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  const clearFilters = () => setFilters(DEFAULT_QUOTE_FILTERS)

  const selectTheme = (theme: string) => {
    updateFilter('theme', filters.theme === theme ? 'all' : theme)
  }

  const selectCollection = (collection: string) => {
    updateFilter(
      'collection',
      filters.collection === collection
        ? 'all'
        : (collection as QuoteCollection),
    )
  }

  const togglePin = (quoteId: string) => {
    setPins((current) => {
      const next = new Set(current)
      if (next.has(quoteId)) {
        next.delete(quoteId)
      } else {
        next.add(quoteId)
      }
      return next
    })
  }

  const copyQuote = async (quote: DiaryQuote) => {
    const text = `“${quote.text}” — ${quote.participantName}`

    try {
      if (!navigator.clipboard) {
        throw new Error('Clipboard unavailable')
      }

      await navigator.clipboard.writeText(text)
      setCopiedId(quote.id)
      window.setTimeout(() => {
        setCopiedId((current) => (current === quote.id ? null : current))
      }, 1600)
    } catch {
      console.log('copy quote', quote.id, text)
    }
  }

  const addToReport = (quote: DiaryQuote) => {
    console.log('add quote to report', quote.id)
  }

  const openSource = (quote: DiaryQuote) => {
    if (quote.sourceReelId) {
      console.log('open source reel', quote.sourceReelId)
    }
  }

  return (
    <div className="diary-quotes">
      <div className="diary-quotes-heading">
        <div className="diary-quotes-heading-copy">
          <span className="diary-quotes-eyebrow">
            <WuIcon icon="wm-format-quote" aria-hidden="true" />
            Research repository
          </span>
          <h2>Quotes</h2>
          <p>
            A curated bank of participant quotes saved by admins and moderators
            from responses, video transcripts, and notes. Keep the strongest
            voices close to the evidence that supports your findings.
          </p>
        </div>

        <div className="diary-quotes-heading-actions">
          <WuButton
            variant="secondary"
            Icon={<WuIcon icon="wm-download" />}
            onClick={() => console.log('export quotes csv')}
          >
            Export CSV
          </WuButton>
          <WuButton
            variant="primary"
            Icon={<WuIcon icon="wm-add" />}
            onClick={() => console.log('add manual quote')}
          >
            Add quote
          </WuButton>
        </div>
      </div>

      <div className="diary-quotes-metrics" aria-label="Quote analytics summary">
        <QuoteMetric
          icon="wm-format-quote"
          value={stats.quoteCount}
          label="Quotes in view"
          detail={`${QUOTES.length} total saved`}
        />
        <QuoteMetric
          icon="wm-group"
          value={stats.participantCount}
          label="Participants"
          detail="unique voices"
        />
        <QuoteMetric
          icon="wm-label"
          value={stats.themeCount}
          label="Themes"
          detail="represented in view"
        />
        <QuoteMetric
          icon="wm-playlist-add-check"
          value={stats.reportReadyCount}
          label="Report-ready"
          detail="pinned or reused"
        />
      </div>

      <div className="diary-quotes-controls">
        <div className="diary-quotes-search">
          <WuInput
            variant="outlined"
            Icon={<WuIcon icon="wm-search" />}
            placeholder="Search quotes, people, themes, or provenance"
            value={filters.query}
            onChange={(event) =>
              updateFilter('query', event.target.value)
            }
            aria-label="Search quotes"
          />
        </div>

        <div className="diary-quotes-filters">
          <QuoteSelect
            label="Filter by source"
            value={filters.origin}
            options={QUOTE_ORIGIN_OPTIONS}
            onChange={(value) =>
              updateFilter('origin', value as QuoteFilters['origin'])
            }
          />
          <QuoteSelect
            label="Filter by sentiment"
            value={filters.sentiment}
            options={QUOTE_SENTIMENT_OPTIONS}
            onChange={(value) =>
              updateFilter('sentiment', value as QuoteFilters['sentiment'])
            }
          />
          <QuoteSelect
            label="Filter by collection"
            value={filters.collection}
            options={QUOTE_COLLECTION_OPTIONS}
            onChange={(value) =>
              updateFilter('collection', value as QuoteFilters['collection'])
            }
          />
          <QuoteSelect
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
          <QuoteSelect
            label="Sort quotes"
            value={filters.sort}
            options={QUOTE_SORT_OPTIONS}
            onChange={(value) =>
              updateFilter('sort', value as QuoteSort)
            }
          />
        </div>

        <span className="diary-quotes-result-count" aria-live="polite">
          {visibleQuotes.length} of {QUOTES.length} quotes
        </span>
      </div>

      <div className="diary-quotes-layout">
        <section className="diary-quotes-gallery" aria-label="Quote gallery">
          {visibleQuotes.length > 0 ? (
            <div className="diary-quotes-grid">
              {visibleQuotes.map((quote) => (
                <QuoteCard
                  key={quote.id}
                  quote={quote}
                  selected={quote.id === selectedQuote?.id}
                  pinned={pins.has(quote.id)}
                  copied={copiedId === quote.id}
                  onSelect={() => setSelectedId(quote.id)}
                  onTogglePin={() => togglePin(quote.id)}
                  onCopy={() => copyQuote(quote)}
                  onAddToReport={() => addToReport(quote)}
                />
              ))}
            </div>
          ) : (
            <div className="diary-quotes-empty" role="status">
              <span className="diary-quotes-empty-icon" aria-hidden="true">
                <WuIcon icon="wm-format-quote" style={{ fontSize: 28 }} />
              </span>
              <h3>No quotes match these filters</h3>
              <p>
                Try a broader search or clear the filters to return to the full
                quote bank.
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

        <aside className="diary-quotes-rail" aria-label="Quote analytics">
          <QuotePanel title="Sentiment signal">
            <SentimentSignal quotes={visibleQuotes} />
          </QuotePanel>

          <QuotePanel title="Top themes">
            <SignalRows
              items={getQuoteThemeCounts(visibleQuotes).slice(0, 5)}
              activeLabel={filters.theme}
              onSelect={selectTheme}
            />
          </QuotePanel>

          <QuotePanel title="Collections">
            <SignalRows
              items={getQuoteCollectionCounts(visibleQuotes)}
              activeLabel={filters.collection}
              onSelect={selectCollection}
            />
          </QuotePanel>

          <QuotePanel title="Quote spotlight">
            {selectedQuote ? (
              <QuoteSpotlight
                quote={selectedQuote}
                pinned={pins.has(selectedQuote.id)}
                copied={copiedId === selectedQuote.id}
                onTogglePin={() => togglePin(selectedQuote.id)}
                onCopy={() => copyQuote(selectedQuote)}
                onAddToReport={() => addToReport(selectedQuote)}
                onOpenSource={() => openSource(selectedQuote)}
              />
            ) : (
              <p className="diary-quotes-empty-copy">
                No quote is selected in this view.
              </p>
            )}
          </QuotePanel>

          <QuotePanel title="Save cadence">
            <ActivitySignal quotes={visibleQuotes} />
            <p className="diary-quotes-activity-note">
              {activity.reduce((total, point) => total + point.quotes, 0)} quotes
              saved in the last 7 days
            </p>
          </QuotePanel>
        </aside>
      </div>
    </div>
  )
}
