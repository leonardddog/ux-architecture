import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  WuButton,
  WuIcon,
  WuMenu,
  WuMenuItem,
  WuMenuRadioItem,
  WuMenuSeparatorItem,
  WuModal,
  WuModalClose,
  WuModalContent,
  WuModalFooter,
  WuModalHeader,
  useWuShowToast,
  type IWuIcons,
} from '@npm-questionpro/wick-ui-lib'
import type { DiaryEntry, DiaryStatus } from '../../data/diaryLibrary'
import type { StudyNavDiscovery } from '../../data/navMotion'
import {
  STUDY_NAV_ITEMS,
  STUDY_NAV_VISIBLE_GROUPS,
  STUDY_BOTTOM_NAV,
  type DiaryLocalNavApproach,
} from '../../data/studyNav'
import type { StudyNavItem } from '../../data/studyNav'
import { DiaryAnalytics } from './DiaryAnalytics'
import { DiaryEdit } from './DiaryEdit'
import { DiaryInvitationSettings } from './DiaryInvitationSettings'
import { DiaryModeration } from './DiaryModeration'
import { DiaryMessages } from './DiaryMessages'
import { DiaryNavIcon } from './DiaryNavIcon'
import { DiaryOverview } from './DiaryOverview'
import { DiaryParticipants } from './DiaryParticipants'
import { DiarySettings } from './DiarySettings'
import type { StudySettings } from './DiarySettings'
import { DEFAULT_STUDY_SETTINGS } from './DiarySettings'

const FIGMA = {
  textPrimary: '#31373f',
  textNav: '#1b3380',
  textMuted: '#545e6b',
  textSubtle: '#98a2b2',
  activeBg: '#e7eefd',
  successBg: '#f4fbf4',
  success: '#138c13',
  white: '#ffffff',
}

const SHOW_DELETE_ACTION = false

type StudyStatus = DiaryStatus

const STUDY_STATUS_META: Record<
  StudyStatus,
  { label: string; icon: IWuIcons; color: string }
> = {
  draft: { label: 'Draft', icon: 'wm-filter-tilt-shift', color: '#1b87e6' },
  live: { label: 'Live', icon: 'wm-play-arrow', color: '#42bd84' },
  paused: { label: 'Paused', icon: 'wm-pause', color: '#daa415' },
  terminated: { label: 'Closed', icon: 'wm-stop', color: '#f85271' },
}

const STUDY_STATUS_OPTIONS = (
  Object.keys(STUDY_STATUS_META) as StudyStatus[]
).map((value) => {
  const meta = STUDY_STATUS_META[value]

  return {
    value,
    Label: (
      <span className="diary-status-menu-item">
        <WuIcon icon={meta.icon} style={{ fontSize: 16, color: meta.color }} />
        {meta.label}
      </span>
    ),
  }
})

const STAR_PATH =
  'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z'

function FavoriteStar({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={20}
      height={20}
      aria-hidden="true"
      focusable="false"
      style={{
        display: 'block',
        flexShrink: 0,
        color: filled ? '#1b87e6' : '#545e6b',
      }}
    >
      <path
        fill={filled ? 'currentColor' : 'none'}
        stroke={filled ? 'none' : 'currentColor'}
        strokeWidth={filled ? 0 : 1.5}
        strokeLinejoin="round"
        d={STAR_PATH}
      />
    </svg>
  )
}

const SECTION_COPY: Record<string, string> = {
  overview: 'A summary of this diary study will appear here.',
  edit: 'The diary editor is where the cover, description, quests and tasks are designed.',
  participants: 'Manage who takes part in this diary study.',
  moderation: 'Review and moderate participant diary submissions.',
  responses: 'Browse participant responses as they come in.',
  analytics: 'Track completion, engagement and recurring themes.',
  reports: 'Create and share reports for this study.',
  messages: 'Message participants and your research team.',
  settings: 'Adjust the study settings and schedule.',
}

const HEADER_NAV_ITEMS: StudyNavItem[] = [
  { id: 'overview', label: 'Overview', icon: 'wm-dashboard' },
  { id: 'edit', label: 'Build', icon: 'wm-design-services' },
  { id: 'participants', label: 'Recruit', icon: 'wm-group' },
  { id: 'moderation', label: 'Responses', icon: 'wm-heap-snapshot-thumbnail' },
  { id: 'analytics', label: 'Insights', icon: 'wm-analytics' },
  { id: 'reports', label: 'Share', icon: 'wm-share', hidden: true },
  { id: 'messages', label: 'Messages', icon: 'wm-forum' },
  { id: 'settings', label: 'Settings', icon: 'wm-settings' },
]

function StudyNavRow({
  item,
  active,
  onSelect,
  compact = false,
}: {
  item: StudyNavItem
  active: boolean
  onSelect: () => void
  compact?: boolean
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-current={active ? 'page' : undefined}
      className={`diary-nav-item${active ? ' diary-nav-item--active' : ''}`}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect()
        }
      }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        width: '100%',
        minHeight: 32,
        padding: '0 8px',
        borderRadius: 4,
        cursor: 'pointer',
      }}
    >
      <DiaryNavIcon
        icon={item.icon}
        size={compact ? 16 : 20}
        color={FIGMA.textNav}
      />
      <span
        className="wu-flex-1 wu-truncate"
        style={{
          color: FIGMA.textNav,
          fontSize: compact ? 12 : 14,
          lineHeight: '16px',
        }}
      >
        {item.label}
      </span>
    </div>
  )
}

function StudyNavHorizontalItem({
  item,
  active,
  onSelect,
}: {
  item: StudyNavItem
  active: boolean
  onSelect: () => void
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-current={active ? 'page' : undefined}
      className={`diary-horizontal-nav-item${
        active ? ' diary-horizontal-nav-item--active' : ''
      }`}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect()
        }
      }}
    >
      <span className="diary-horizontal-nav-item-pill">
        <DiaryNavIcon
          icon={item.icon}
          size={16}
          color={active ? FIGMA.textNav : '#75808f'}
        />
        <span className="diary-horizontal-nav-item-label">{item.label}</span>
      </span>
      <span
        className="diary-horizontal-nav-item-underline"
        aria-hidden="true"
      />
    </div>
  )
}

function SectionHeading({
  folder,
  title,
}: {
  folder: string
  title: string
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span
        className="wu-text-xs"
        style={{ color: FIGMA.textSubtle, lineHeight: '16px' }}
      >
        {folder}
      </span>
      <h1
        className="wu-font-medium"
        style={{
          margin: 0,
          fontSize: 18,
          lineHeight: '32px',
          color: FIGMA.textPrimary,
        }}
      >
        {title}
      </h1>
    </div>
  )
}

function SectionPlaceholder({ item }: { item: StudyNavItem }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        minHeight: 320,
        padding: 48,
        borderRadius: 8,
        border: '1px dashed #c2d1f4',
        background: '#f5f8ff',
        textAlign: 'center',
      }}
    >
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 48,
          height: 48,
          borderRadius: '50%',
          background: FIGMA.activeBg,
          color: FIGMA.textNav,
          marginBottom: 4,
        }}
      >
        <WuIcon icon={item.icon} style={{ fontSize: 24 }} />
      </span>

      <p
        className="wu-text-sm wu-font-medium"
        style={{
          margin: 0,
          color: FIGMA.textPrimary,
          lineHeight: '20px',
        }}
      >
        This section is not built yet
      </p>
      <p
        className="wu-text-sm"
        style={{ margin: 0, color: FIGMA.textMuted, lineHeight: '20px' }}
      >
        {SECTION_COPY[item.id]}
      </p>
    </div>
  )
}

export function DiaryStudy({
  entry,
  sidebarOpen,
  discoveryMode,
  localNavApproach,
  onSidebarOpenChange,
  onToggleFavorite,
  activeId,
  onActiveChange,
}: {
  entry: DiaryEntry
  sidebarOpen: boolean
  discoveryMode: StudyNavDiscovery
  localNavApproach: DiaryLocalNavApproach
  onSidebarOpenChange: (open: boolean) => void
  onToggleFavorite: () => void
  activeId: string
  onActiveChange: (id: string) => void
}) {
  const [participantsView, setParticipantsView] = useState<
    'list' | 'invitation-settings'
  >('list')
  const [actionsMenuOpen, setActionsMenuOpen] = useState(false)
  const [status, setStatus] = useState<StudyStatus>(
    entry.status ?? 'draft',
  )
  const [statusMenuOpen, setStatusMenuOpen] = useState(false)
  const [terminateModalOpen, setTerminateModalOpen] = useState(false)
  const [settings, setSettings] = useState<StudySettings>(() => ({
    ...DEFAULT_STUDY_SETTINGS,
    title: entry.title,
  }))
  const invitationButtonRef = useRef<HTMLButtonElement>(null)
  const openedSettingsRef = useRef(false)
  const hasLaunchedRef = useRef((entry.status ?? 'draft') === 'live')
  const { showToast } = useWuShowToast()
  const sectionRef = useRef<HTMLElement>(null)
  const previousSectionRef = useRef(activeId)

  useLayoutEffect(() => {
    if (previousSectionRef.current === activeId) {
      return
    }
    previousSectionRef.current = activeId

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const el = sectionRef.current
      if (!el) {
        return
      }

      gsap.fromTo(
        el,
        { opacity: 0.4 },
        {
          opacity: 1,
          duration: 0.22,
          ease: 'sine.out',
          overwrite: 'auto',
          clearProps: 'opacity',
        },
      )
    })

    return () => mm.revert()
  }, [activeId])

  useEffect(() => {
    if (participantsView === 'list' && openedSettingsRef.current) {
      openedSettingsRef.current = false
      invitationButtonRef.current?.focus()
    }
  }, [participantsView])

  useEffect(() => {
    if (status !== 'live' || hasLaunchedRef.current) return
    hasLaunchedRef.current = true
    showToast({
      message: `"${entry.title}" is now live`,
      variant: 'success',
    })
  }, [status, entry.title, showToast])

  const openInvitationSettings = () => {
    openedSettingsRef.current = true
    setParticipantsView('invitation-settings')
  }

  const closeInvitationSettings = () => {
    setParticipantsView('list')
  }

  const selectSection = (id: string) => {
    if (id !== 'participants') {
      openedSettingsRef.current = false
      setParticipantsView('list')
    }
    onActiveChange(id)
  }

  const activeItem =
    STUDY_NAV_ITEMS.find((item) => item.id === activeId) ?? STUDY_NAV_ITEMS[0]
  const isEdit = activeItem.id === 'edit'
  const isOverview = activeItem.id === 'overview'
  const isParticipants = activeItem.id === 'participants'
  const isModeration = activeItem.id === 'moderation'
  const isAnalytics = activeItem.id === 'analytics'
  const isMessages = activeItem.id === 'messages'
  const isSettings = activeItem.id === 'settings'
  const isFullHeightSection =
    isOverview ||
    isParticipants ||
    isModeration ||
    isAnalytics ||
    isMessages
  const isInDiaryNav = localNavApproach === 'in-diary'
  const isInHeaderNav = localNavApproach === 'in-header'
  const showStudyAside = !isInHeaderNav
  const visibleNavGroups = STUDY_NAV_VISIBLE_GROUPS
  const compactNavItems = visibleNavGroups.flatMap((group) => group.items)
  const statusMeta = STUDY_STATUS_META[status]

  return (
    <div
      className={`wu-flex wu-flex-1 diary-study${
        isInDiaryNav
          ? ' diary-study--in-diary'
          : isInHeaderNav
            ? ' diary-study--in-header'
            : ''
      }`}
      style={{
        minHeight: 0,
        background: FIGMA.white,
        alignItems: 'stretch',
        flexDirection: isInDiaryNav || isInHeaderNav ? 'column' : 'row',
        overflow: 'hidden',
      }}
    >
      {isInHeaderNav ? (
        <header
          className={`diary-study-header${
            actionsMenuOpen ? ' diary-study-header--menu-open' : ''
          }`}
        >
          <div className="diary-study-title-row">
            <h1 className="diary-study-title" title={entry.title}>
              {entry.title}
            </h1>
            <div className="diary-study-actions">
              <div className="diary-study-actions-secondary">
                <WuMenu
                  open={actionsMenuOpen}
                  onOpenChange={setActionsMenuOpen}
                  position={{ align: 'end' }}
                  Trigger={
                    <button
                      type="button"
                      className="diary-icon-button"
                      aria-label="More actions"
                    >
                      <WuIcon
                        icon="wm-more-vert"
                        style={{ fontSize: 20, color: '#545e6b' }}
                      />
                    </button>
                  }
                >
                  <WuMenuItem
                    Icon={
                      <WuIcon icon="wm-file-copy" style={{ fontSize: 16 }} />
                    }
                    onClick={() => console.log('duplicate study')}
                  >
                    Duplicate
                  </WuMenuItem>
                  <WuMenuItem
                    Icon={
                      <WuIcon
                        icon="wm-drive-file-move"
                        style={{ fontSize: 16 }}
                      />
                    }
                    onClick={() => console.log('move to another folder')}
                  >
                    Move
                  </WuMenuItem>
                  <WuMenuItem
                    Icon={
                      <WuIcon icon="wm-download" style={{ fontSize: 16 }} />
                    }
                    onClick={() => console.log('export study')}
                  >
                    Export
                  </WuMenuItem>
                  <WuMenuSeparatorItem />
                  <WuMenuItem
                    Icon={
                      <WuIcon icon="wm-archive" style={{ fontSize: 16 }} />
                    }
                    onClick={() => console.log('archive study')}
                  >
                    Archive
                  </WuMenuItem>
                  {SHOW_DELETE_ACTION && (
                    <WuMenuItem
                      Icon={
                        <WuIcon
                          icon="wm-delete"
                          style={{ fontSize: 16, color: '#cc0400' }}
                        />
                      }
                      onClick={() => console.log('delete study')}
                    >
                      <span style={{ color: '#cc0400' }}>Delete</span>
                    </WuMenuItem>
                  )}
                </WuMenu>
                <button
                  type="button"
                  className="diary-icon-button"
                  aria-label={
                    entry.favorite
                      ? 'Remove from favorites'
                      : 'Add to favorites'
                  }
                  aria-pressed={entry.favorite === true}
                  onClick={onToggleFavorite}
                >
                  <FavoriteStar filled={entry.favorite === true} />
                </button>
              </div>
              <button
                type="button"
                className="diary-preview-button"
                onClick={() => console.log('preview diary')}
              >
                <WuIcon
                  icon="wm-visibility"
                  style={{ fontSize: 16, color: '#1b87e6' }}
                />
                Preview
              </button>
              <div className="diary-status-combo">
                <button
                  type="button"
                  className="diary-status-combo-main"
                  onClick={() => console.log('study status')}
                >
                  <WuIcon
                    icon={statusMeta.icon}
                    style={{ fontSize: 16, color: statusMeta.color }}
                  />
                  <span className="diary-status-label">
                    {statusMeta.label}
                  </span>
                </button>
                {status !== 'terminated' ? (
                  <WuMenu
                    open={statusMenuOpen}
                    onOpenChange={setStatusMenuOpen}
                    position={{ align: 'end' }}
                    Trigger={
                      <button
                        type="button"
                        className="diary-status-combo-caret"
                        aria-label="Change study status"
                      >
                        <WuIcon
                          icon="wm-arrow-drop-down"
                          style={{ fontSize: 20, color: FIGMA.textMuted }}
                        />
                      </button>
                    }
                  >
                    <WuMenuRadioItem
                      value={status}
                      onValueChange={(value) => {
                        setStatusMenuOpen(false)

                        if (value === 'terminated') {
                          setTerminateModalOpen(true)
                          return
                        }

                        setStatus(value as StudyStatus)
                      }}
                      options={STUDY_STATUS_OPTIONS}
                    />
                  </WuMenu>
                ) : null}
              </div>
            </div>
          </div>
          <nav className="diary-horizontal-nav" aria-label="Study sections">
            <div className="diary-horizontal-nav-items">
              {HEADER_NAV_ITEMS.filter((item) => !item.hidden).map((item) => (
                <StudyNavHorizontalItem
                  key={item.id}
                  item={item}
                  active={activeId === item.id}
                  onSelect={() => selectSection(item.id)}
                />
              ))}
            </div>
          </nav>
        </header>
      ) : isInDiaryNav ? (
        <header className="diary-local-nav-header">
          <button
            type="button"
            className="diary-icon-button"
            aria-label={
              sidebarOpen ? 'Hide study sidebar' : 'Show study sidebar'
            }
            onClick={() => onSidebarOpenChange(!sidebarOpen)}
          >
            <WuIcon
              icon={
                sidebarOpen ? 'wm-left-panel-close' : 'wm-left-panel-open'
              }
              style={{ fontSize: 18, color: FIGMA.textNav }}
            />
          </button>
          <h1 className="diary-local-nav-title" title={entry.title}>
            {entry.title}
          </h1>
        </header>
      ) : null}

      <div
        className="wu-flex wu-flex-1"
        style={{ minHeight: 0, alignItems: 'stretch', overflow: 'hidden' }}
      >
      {showStudyAside ? (
      <aside
        className={`diary-study-aside${
          sidebarOpen ? '' : ' diary-study-aside--hidden'
        }${isInDiaryNav ? ' diary-study-aside--in-diary' : ''}`}
        aria-hidden={!sidebarOpen}
        style={{
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          overflow: 'hidden',
          background: FIGMA.white,
        }}
      >
        <div className="diary-study-aside-inner">
          {!isInDiaryNav ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              padding: 16,
            }}
          >
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <p
                style={{
                  flex: 1,
                  minWidth: 0,
                  margin: 0,
                  fontSize: 14,
                  fontWeight: 500,
                  lineHeight: '21px',
                  color: FIGMA.textNav,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {entry.title}
              </p>

              <div className="diary-study-aside-actions">
                <button
                  type="button"
                  className="diary-icon-button"
                  aria-label={`More actions for ${entry.title}`}
                >
                  <WuIcon
                    icon="wm-more-vert"
                    style={{ fontSize: 18, color: FIGMA.textMuted }}
                  />
                </button>

                <button
                  type="button"
                  className="diary-icon-button"
                  aria-label="Hide study sidebar"
                  onClick={() => onSidebarOpenChange(false)}
                >
                  <WuIcon
                    icon={
                      discoveryMode === 'in-section-discover'
                        ? 'wm-left-panel-close'
                        : 'wm-close'
                    }
                    style={{ fontSize: 18, color: FIGMA.textMuted }}
                  />
                </button>
              </div>
            </div>

            <div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  height: 24,
                  padding: '0 6px',
                  borderRadius: 20,
                  background: FIGMA.successBg,
                  color: FIGMA.success,
                  fontSize: 12,
                  lineHeight: '16px',
                }}
              >
                Active
              </span>
            </div>
          </div>
          ) : null}

          <nav
            className="diary-study-nav-scroll"
            aria-label="Study sections"
            style={{
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: isInDiaryNav ? 1 : 16,
              padding: isInDiaryNav ? 8 : '16px 8px 8px',
            }}
          >
            {isInDiaryNav
              ? compactNavItems.map((item) => (
                  <StudyNavRow
                    key={item.id}
                    item={item}
                    active={activeId === item.id}
                    onSelect={() => selectSection(item.id)}
                    compact
                  />
                ))
              : visibleNavGroups.map((group) => (
                  <div
                    key={group.label ?? group.items[0].id}
                    style={{ display: 'flex', flexDirection: 'column', width: '100%' }}
                  >
                    {group.label && (
                      <div style={{ paddingLeft: 8, marginBottom: 0 }}>
                        <span
                          style={{
                            fontSize: 12,
                            lineHeight: '16px',
                            color: FIGMA.textSubtle,
                          }}
                        >
                          {group.label}
                        </span>
                      </div>
                    )}

                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                        width: '100%',
                      }}
                    >
                      {group.items.map((item) => (
                        <StudyNavRow
                          key={item.id}
                          item={item}
                          active={activeId === item.id}
                          onSelect={() => selectSection(item.id)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
          </nav>

          <div
            style={{
              flexShrink: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: isInDiaryNav ? 0 : 4,
              padding: '16px 8px 8px',
            }}
          >
            {STUDY_BOTTOM_NAV.map((item) => (
              <StudyNavRow
                key={item.id}
                item={item}
                active={activeId === item.id}
                onSelect={() => selectSection(item.id)}
                compact={isInDiaryNav}
              />
            ))}
          </div>
        </div>
      </aside>
      ) : null}

      <section
        ref={sectionRef}
        className="diary-study-section"
        style={{
          flex: 1,
          minWidth: 0,
          minHeight: 0,
          display: isFullHeightSection || isEdit ? 'flex' : undefined,
          flexDirection:
            isFullHeightSection || isEdit ? 'column' : undefined,
          overflowY:
            isFullHeightSection || isEdit ? 'hidden' : 'auto',
          padding: isEdit ? 0 : isFullHeightSection ? '32px 0 0' : 32,
          background: FIGMA.white,
        }}
      >
        {isEdit ? (
          <DiaryEdit entry={entry} />
        ) : isOverview ? (
          <DiaryOverview onNavigate={selectSection} />
        ) : isParticipants ? (
          <div className="diary-subview-stack">
            <div
              className={`diary-subview-panel${
                participantsView === 'list'
                  ? ' diary-subview-panel--active'
                  : ''
              }`}
              aria-hidden={participantsView !== 'list'}
              inert={participantsView !== 'list'}
            >
              <div className="diary-participants-content">
                <DiaryParticipants
                  invitationButtonRef={invitationButtonRef}
                  onOpenInvitationSettings={openInvitationSettings}
                />
              </div>
            </div>

            <div
              className={`diary-subview-panel${
                participantsView === 'invitation-settings'
                  ? ' diary-subview-panel--active'
                  : ''
              }`}
              aria-hidden={participantsView !== 'invitation-settings'}
              inert={participantsView !== 'invitation-settings'}
            >
              <DiaryInvitationSettings
                active={participantsView === 'invitation-settings'}
                onBack={closeInvitationSettings}
              />
            </div>
          </div>
        ) : isModeration ? (
          <DiaryModeration />
        ) : isAnalytics ? (
          <DiaryAnalytics />
        ) : isMessages ? (
          <DiaryMessages />
        ) : isSettings ? (
          <div
            className="wu-flex wu-flex-col"
            style={{ gap: 24, maxWidth: 960 }}
          >
            <DiarySettings settings={settings} onChange={setSettings} />
          </div>
        ) : (
          <>
            <SectionHeading folder={entry.folder} title={activeItem.label} />

            <div style={{ marginTop: 16 }}>
              <SectionPlaceholder item={activeItem} />
            </div>
          </>
        )}
      </section>
      </div>

      <WuModal
        open={terminateModalOpen}
        onOpenChange={setTerminateModalOpen}
        color="error"
        size="sm"
      >
        <WuModalHeader>Terminate diary?</WuModalHeader>
        <WuModalContent>
          <p className="diary-terminate-modal-copy">
            Terminating this diary is permanent. It will stop collecting
            responses and can’t be reactivated.
          </p>
        </WuModalContent>
        <WuModalFooter>
          <WuModalClose variant="secondary">Cancel</WuModalClose>
          <WuButton
            color="error"
            onClick={() => {
              setStatus('terminated')
              setTerminateModalOpen(false)
              showToast({
                message: `"${entry.title}" has been terminated`,
                variant: 'info',
              })
            }}
          >
            Terminate
          </WuButton>
        </WuModalFooter>
      </WuModal>

    </div>
  )
}
