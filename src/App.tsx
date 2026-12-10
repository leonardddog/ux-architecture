import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  WuAppHeader,
  WuButton,
  WuFooter,
  WuIcon,
  WuSidebar,
  WuToast,
  useWuShowToast,
  useWuSidebar,
} from '@npm-questionpro/wick-ui-lib'
import { demoUser, PRODUCT_NAME, productCategories } from './data/appHeader'
import {
  DIARY_ENTRIES,
  DIARY_LIBRARY_ROUTE,
  diaryStudyRoute,
} from './data/diaryLibrary'
import type { DiaryEntry, DiaryFilter } from './data/diaryLibrary'
import {
  DEFAULT_STUDY_NAV_DISCOVERY,
  toNavRect,
  type StudyNavDiscovery,
  type StudyNavMorphSnapshot,
  type StudyNavMorphSource,
} from './data/navMotion'
import {
  DEFAULT_DIARY_LOCAL_NAV,
  DEFAULT_SECTION,
  type DiaryLocalNavApproach,
} from './data/studyNav'
import { AppSidebar } from './components/AppSidebar'
import { ProtoboxDrawer } from './components/ProtoboxDrawer'
import { StudyNavMorph } from './components/StudyNavMorph'
import {
  DiaryBreadcrumbs,
  type DiaryBreadcrumbItem,
} from './components/diaries/DiaryBreadcrumbs'
import { DiaryLibrary } from './components/diaries/DiaryLibrary'
import { DiaryStudy } from './components/diaries/DiaryStudy'
import { HomeDashboard } from './components/home/HomeDashboard'
import { SectionHeader } from './components/SectionHeader'
import { UsabilityTestLibrary } from './components/usability-tests/UsabilityTestLibrary'

const PAGES: Record<
  string,
  { title: string; body: string; actionLabel?: string }
> = {
  '#/home': {
    title: 'Home',
    body: 'Overview and recent activity will live here.',
  },
  '#/ux-research/usability-tests': {
    title: 'Usability tests',
    body: 'Manage and analyze usability test sessions.',
    actionLabel: 'New usability test',
  },
  '#/qualitative-research/interviews': {
    title: 'Interviews',
    body: 'Schedule and review in-depth interview studies.',
    actionLabel: 'New interview',
  },
  '#/qualitative-research/focus-groups': {
    title: 'Focus groups',
    body: 'Moderate and analyze focus group discussions.',
    actionLabel: 'New focus group',
  },
  '#/qualitative-research/diaries': {
    title: 'Diaries',
    body: 'Longitudinal diary study entries and insights.',
    actionLabel: 'New diary',
  },
  '#/panels': {
    title: 'Panels',
    body: 'Recruit and manage research participant panels.',
  },
  '#/analytics': {
    title: 'Analytics',
    body: 'Cross-study analytics and reporting.',
  },
  '#/settings': {
    title: 'Settings',
    body: 'Workspace and account configuration.',
  },
}

const DEFAULT_ROUTE = '#/home'

/**
 * Collapses the global sidebar to its icon rail when a diary opens, then
 * restores whatever state it had before the diary was entered — except when
 * returning to the diaries list, where it stays collapsed. The global trigger
 * stays available inside a diary, so the rail can be expanded again.
 */
function DiarySidebarSync({
  inStudy,
  keepCollapsedOnExit,
}: {
  inStudy: boolean
  keepCollapsedOnExit: boolean
}) {
  const { open, setOpen } = useWuSidebar()
  const wasOpenRef = useRef<boolean | null>(null)

  // Collapse the rail once on entry. Later expansions are user-driven, so this
  // must not keep forcing the sidebar closed.
  useEffect(() => {
    if (!inStudy || wasOpenRef.current !== null) return
    wasOpenRef.current = open
    if (open) setOpen(false)
  }, [inStudy, open, setOpen])

  useEffect(() => {
    if (inStudy || wasOpenRef.current === null) return
    const previous = wasOpenRef.current
    wasOpenRef.current = null

    // Returning to the diaries list keeps the rail collapsed. The saved
    // pre-diary state is discarded so later navigation does not reopen it.
    if (keepCollapsedOnExit) {
      if (open) setOpen(false)
      return
    }

    if (open !== previous) setOpen(previous)
  }, [inStudy, keepCollapsedOnExit, open, setOpen])

  return null
}

/**
 * On a fresh load the global sidebar starts open (`defaultOpen`). Give the
 * user a few seconds to see the navigation, then collapse it to the icon
 * rail. Runs once per mount, so manual toggles afterwards are respected.
 */
function IntroSidebarAutoClose({
  inStudy,
  delay = 3000,
}: {
  inStudy: boolean
  delay?: number
}) {
  const { setOpen } = useWuSidebar()

  useEffect(() => {
    if (inStudy) return
    const timer = window.setTimeout(() => setOpen(false), delay)
    return () => window.clearTimeout(timer)
  }, [inStudy, setOpen, delay])

  return null
}

function App() {
  const { showToast } = useWuShowToast()
  const [route, setRoute] = useState(
    () => window.location.hash || DEFAULT_ROUTE,
  )
  const [studySidebarOpen, setStudySidebarOpen] = useState(true)
  const [navMorph, setNavMorph] = useState<StudyNavMorphSnapshot | null>(null)
  const [studySection, setStudySection] = useState(DEFAULT_SECTION)
  const [studyNavDiscovery, setStudyNavDiscovery] =
    useState<StudyNavDiscovery>(DEFAULT_STUDY_NAV_DISCOVERY)
  const [diaryLocalNav, setDiaryLocalNav] = useState<DiaryLocalNavApproach>(
    DEFAULT_DIARY_LOCAL_NAV,
  )
  const [protoBoxOpen, setProtoBoxOpen] = useState(false)
  const [diaryFilter, setDiaryFilter] = useState<DiaryFilter>({
    type: 'nav',
    value: 'all',
  })
  const [favoriteIds, setFavoriteIds] = useState<ReadonlySet<string>>(
    () =>
      new Set(
        DIARY_ENTRIES.filter((entry) => entry.favorite).map(
          (entry) => entry.id,
        ),
      ),
  )

  const diaryEntries = useMemo(
    () =>
      DIARY_ENTRIES.map((entry) => ({
        ...entry,
        favorite: favoriteIds.has(entry.id),
      })),
    [favoriteIds],
  )

  const toggleDiaryFavorite = useCallback(
    (id: string) => {
      const adding = !favoriteIds.has(id)
      setFavoriteIds((previous) => {
        const next = new Set(previous)
        if (adding) {
          next.add(id)
        } else {
          next.delete(id)
        }
        return next
      })

      const title =
        diaryEntries.find((entry) => entry.id === id)?.title ?? 'This study'
      showToast({
        message: adding
          ? `Added "${title}" to favorites`
          : `Removed "${title}" from favorites`,
        variant: 'info',
        duration: 2000,
      })
    },
    [favoriteIds, diaryEntries, showToast],
  )

  useEffect(() => {
    const onHashChange = () =>
      setRoute(window.location.hash || DEFAULT_ROUTE)
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const page = PAGES[route] ?? PAGES[DEFAULT_ROUTE]

  const diaryStudyId = route.startsWith(`${DIARY_LIBRARY_ROUTE}/`)
    ? route.slice(DIARY_LIBRARY_ROUTE.length + 1)
    : null
  const studyEntry = diaryStudyId
    ? diaryEntries.find((entry) => entry.id === diaryStudyId)
    : undefined
  const isDiaryLibrary =
    route === DIARY_LIBRARY_ROUTE ||
    (diaryStudyId !== null && studyEntry === undefined)
  const activePage = isDiaryLibrary ? PAGES[DIARY_LIBRARY_ROUTE] : page

  useEffect(() => {
    setNavMorph(null)
    setStudySidebarOpen(true)
    setStudySection(DEFAULT_SECTION)
  }, [diaryStudyId])

  useEffect(() => {
    if (route === DIARY_LIBRARY_ROUTE) {
      setDiaryFilter({ type: 'nav', value: 'all' })
    }
  }, [route])

  const openDiary = (entry: DiaryEntry) => {
    window.location.hash = diaryStudyRoute(entry.id)
  }

  const openDiaryLibrary = (filter: DiaryFilter) => {
    setDiaryFilter(filter)
    if (route !== DIARY_LIBRARY_ROUTE) {
      window.location.hash = DIARY_LIBRARY_ROUTE
    }
  }

  const diarySectionTitle = PAGES[DIARY_LIBRARY_ROUTE].title
  const breadcrumbs: DiaryBreadcrumbItem[] = studyEntry
    ? [
      {
        label: diarySectionTitle,
        href: DIARY_LIBRARY_ROUTE,
        onClick: () => setDiaryFilter({ type: 'nav', value: 'all' }),
      },
      {
        label: studyEntry.folder,
        onClick: () =>
          openDiaryLibrary({ type: 'folder', value: studyEntry.folder }),
      },
      { label: studyEntry.title },
    ]
    : isDiaryLibrary
      ? [{ label: diarySectionTitle }]
      : []

  const restoreStudyNav = useCallback((source: StudyNavMorphSource) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setNavMorph(null)
      setStudySidebarOpen(true)
      return
    }

    // Measure and snapshot the fixed nav while it is still closed. Its inner
    // panel keeps its full size, so this is the exact landing rect.
    const fixedInner = document.querySelector<HTMLElement>(
      '.diary-study-aside-inner',
    )
    if (!fixedInner) {
      setStudySidebarOpen(true)
      return
    }

    const targetRect = fixedInner.getBoundingClientRect()
    if (targetRect.width === 0 || targetRect.height === 0) {
      setStudySidebarOpen(true)
      return
    }

    setNavMorph({
      ...source,
      id: performance.now(),
      to: toNavRect(targetRect),
      fixedHtml: fixedInner.innerHTML,
    })
    setStudySidebarOpen(true)
  }, [])

  const completeNavMorph = useCallback(() => setNavMorph(null), [])

  const changeStudyNavDiscovery = useCallback((mode: StudyNavDiscovery) => {
    // A mode switch changes the flyout's reference element, so never carry an
    // in-flight morph or an open flyout across to the new configuration.
    setNavMorph(null)
    setStudyNavDiscovery(mode)
  }, [])

  return (
    <div
      style={studyEntry ? undefined : { minHeight: '100vh' }}
      className={`app-shell wu-bg-gray-10${studyEntry ? ' diary-study-page' : ''}${protoBoxOpen ? ' app-shell--protobox-open' : ''}`}
    >
      <WuAppHeader
        productName={PRODUCT_NAME}
        categories={productCategories}
        user={demoUser}
        onLogout={() => console.log('logout')}
      >
        <div className="app-header-context">
          <DiaryBreadcrumbs items={breadcrumbs} />
        </div>
      </WuAppHeader>
      <WuSidebar
        Sidebar={
          <AppSidebar
            activeRoute={route}
            discoveryMode={studyNavDiscovery}
            showStudyNav={
              studyEntry !== undefined &&
              !studySidebarOpen &&
              diaryLocalNav !== 'in-header'
            }
            onShowStudyNav={() => setStudySidebarOpen(true)}
            onRestoreStudyNav={restoreStudyNav}
            activeSection={studySection}
            onSelectSection={setStudySection}
            studyTitle={studyEntry?.title}
          />
        }
        defaultOpen
      >
        <DiarySidebarSync
          inStudy={studyEntry !== undefined}
          keepCollapsedOnExit={isDiaryLibrary}
        />
        <IntroSidebarAutoClose inStudy={studyEntry !== undefined} />
        <div
          className="wu-flex wu-flex-col wu-flex-1 wu-bg-white"
          style={
            studyEntry
              ? {
                height: 'calc(100svh - 48px)',
                maxHeight: 'calc(100svh - 48px)',
                minHeight: 0,
              }
              : undefined
          }
        >
          {studyEntry ? (
            <DiaryStudy
              key={studyEntry.id}
              entry={studyEntry}
              sidebarOpen={studySidebarOpen}
              discoveryMode={studyNavDiscovery}
              localNavApproach={diaryLocalNav}
              onSidebarOpenChange={setStudySidebarOpen}
              onToggleFavorite={() => toggleDiaryFavorite(studyEntry.id)}
              activeId={studySection}
              onActiveChange={setStudySection}
            />
          ) : (
            <>
              <SectionHeader
                title={activePage.title}
                actions={
                  activePage.actionLabel ? (
                    <WuButton
                      variant="primary"
                      Icon={<WuIcon icon="wm-add-2" />}
                      onClick={() =>
                        console.log('new:', activePage.actionLabel)
                      }
                    >
                      {activePage.actionLabel}
                    </WuButton>
                  ) : undefined
                }
              />
              {route === '#/home' ? (
                <HomeDashboard />
              ) : route === '#/ux-research/usability-tests' ? (
                <UsabilityTestLibrary />
              ) : isDiaryLibrary ? (
                <DiaryLibrary
                  entries={diaryEntries}
                  onOpen={openDiary}
                  filter={diaryFilter}
                  onFilterChange={setDiaryFilter}
                />
              ) : (
                <div className="wu-flex-1 wu-p-6">
                  <p className="wu-text-sm wu-text-gray-subtle">
                    {activePage.body}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
        <WuFooter className="app-footer">
          <div className="app-footer-content">
            <span>Information architecture &copy; QuestionPro 2026</span>
            <WuButton
              size="md"
              variant="secondary"
              iconOnly
              aria-label={protoBoxOpen ? 'Close Proto-Box' : 'Open Proto-Box'}
              aria-expanded={protoBoxOpen}
              aria-controls="protobox-drawer"
              Icon={
                <WuIcon
                  icon="wm-lab-research"
                  style={{ color: '#545e6b' }}
                />
              }
              onClick={() => setProtoBoxOpen((open) => !open)}
            />
          </div>
        </WuFooter>
        <ProtoboxDrawer
          open={protoBoxOpen}
          onOpenChange={setProtoBoxOpen}
          studyNavDiscovery={studyNavDiscovery}
          onStudyNavDiscoveryChange={changeStudyNavDiscovery}
          diaryLocalNav={diaryLocalNav}
          onDiaryLocalNavChange={setDiaryLocalNav}
        />
        {navMorph ? (
          <StudyNavMorph
            key={navMorph.id}
            snapshot={navMorph}
            onComplete={completeNavMorph}
          />
        ) : null}
        <WuToast />
      </WuSidebar>
    </div>
  )
}

export default App
