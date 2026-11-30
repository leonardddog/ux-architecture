import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  FloatingPortal,
  autoUpdate,
  offset,
  safePolygon,
  shift,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
  useRole,
} from '@floating-ui/react'
import {
  useWuSidebar,
  WuIcon,
  WuSidebarContent,
  WuSidebarFooter,
  WuSidebarGroup,
  WuSidebarItem,
  WuSidebarMenu,
} from '@npm-questionpro/wick-ui-lib'
import { DIARY_LIBRARY_ROUTE } from '../data/diaryLibrary'
import {
  NAV_HANDOFF_DURATION,
  NAV_HANDOFF_EASE,
  toNavRect,
  type StudyNavDiscovery,
  type StudyNavMorphSource,
} from '../data/navMotion'
import { STUDY_BOTTOM_NAV, STUDY_NAV_GROUPS } from '../data/studyNav'
import type { StudyNavItem } from '../data/studyNav'
import { DiaryNavIcon } from './diaries/DiaryNavIcon'

type AppSidebarProps = {
  activeRoute?: string
  discoveryMode: StudyNavDiscovery
  /** Shows the study-navigation restore control under the sidebar trigger. */
  showStudyNav?: boolean
  onShowStudyNav?: () => void
  /** Starts the shared-shell morph from the currently visible flyout. */
  onRestoreStudyNav?: (source: StudyNavMorphSource) => void
  activeSection: string
  onSelectSection: (id: string) => void
  studyTitle?: string
}

function FlyoutRow({
  item,
  active,
  onSelect,
}: {
  item: StudyNavItem
  active: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={active}
      className={`study-flyout-item${
        active ? ' study-flyout-item--active' : ''
      }`}
      onClick={onSelect}
    >
      <DiaryNavIcon icon={item.icon} size={16} color="#1b3380" />
      <span>{item.label}</span>
    </button>
  )
}

export function AppSidebar({
  activeRoute,
  discoveryMode,
  showStudyNav = false,
  onShowStudyNav,
  onRestoreStudyNav,
  activeSection,
  onSelectSection,
  studyTitle,
}: AppSidebarProps) {
  const { state: sidebarState, isMobile } = useWuSidebar()
  const isInNavDiscover = discoveryMode === 'in-nav-discover'
  const isInSectionDiscover = discoveryMode === 'in-section-discover'
  const flyoutEnabled =
    showStudyNav &&
    !isMobile &&
    (isInNavDiscover ? sidebarState === 'collapsed' : true)
  const [flyoutOpen, setFlyoutOpen] = useState(false)
  const globalRailRef = useRef<HTMLElement | null>(null)

  const { refs, floatingStyles, context } = useFloating({
    placement: 'right-start',
    // Keep a 4px gap from the global nav for both hover targets. The rail ref
    // is captured from the Diaries item, so this works while collapsed/expanded
    // and regardless of how much inset the item itself has.
    middleware: [
      offset(({ rects }) => {
        if (isInNavDiscover || !globalRailRef.current) return 12
        return (
          globalRailRef.current.getBoundingClientRect().right -
          (rects.reference.x + rects.reference.width) +
          4
        )
      }),
      shift({ padding: 4 }),
    ],
    whileElementsMounted: autoUpdate,
    open: flyoutOpen,
    onOpenChange: setFlyoutOpen,
  })

  const hover = useHover(context, {
    enabled: flyoutEnabled,
    mouseOnly: true,
    delay: { open: 80, close: 160 },
    handleClose: safePolygon({ blockPointerEvents: true }),
  })
  const focus = useFocus(context, { enabled: flyoutEnabled })
  const dismiss = useDismiss(context, { enabled: flyoutEnabled })
  const role = useRole(context, { enabled: flyoutEnabled, role: 'menu' })
  const { getReferenceProps, getFloatingProps } = useInteractions([
    hover,
    focus,
    dismiss,
    role,
  ])

  const restoreRowRef = useRef<HTMLDivElement>(null)
  const restoreButtonRef = useRef<HTMLButtonElement>(null)
  // FloatingPortal attaches its children in a layout effect, so the panel is
  // not available on the first commit. Track it in state to re-run the tween
  // setup once it exists.
  const [flyoutPanel, setFlyoutPanel] = useState<HTMLDivElement | null>(null)
  const wasVisible = useRef<boolean | null>(null)
  const wasFlyoutOpen = useRef<boolean | null>(null)

  // Callback refs (stable via useCallback) are needed here: FloatingPortal
  // mounts its children in a layout effect, so the panel is not present during
  // the first passive effect pass.
  const setRestoreButton = useCallback(
    (node: HTMLButtonElement | null) => {
      restoreButtonRef.current = node
      if (discoveryMode === 'in-nav-discover') refs.setReference(node)
    },
    [discoveryMode, refs],
  )
  const setDiariesItem = useCallback(
    (node: HTMLLIElement | null) => {
      if (discoveryMode !== 'in-section-discover') {
        globalRailRef.current = null
        return
      }

      globalRailRef.current =
        node?.closest<HTMLElement>('[data-sidebar="sidebar"]') ?? null
      refs.setReference(node)
    },
    [discoveryMode, refs],
  )
  const setFloatingPosition = useCallback(
    (node: HTMLDivElement | null) => refs.setFloating(node),
    [refs],
  )

  useEffect(() => {
    if (!flyoutEnabled) setFlyoutOpen(false)
  }, [flyoutEnabled])

  // A configuration switch changes the reference element, so close any open
  // hover state before the new target takes over.
  useEffect(() => {
    setFlyoutOpen(false)
  }, [discoveryMode])

  useLayoutEffect(() => {
    const row = restoreRowRef.current
    const button = restoreButtonRef.current
    if (!row || !button) return

    const firstRun = wasVisible.current === null
    const previouslyVisible = wasVisible.current ?? false
    wasVisible.current = showStudyNav

    const setFinalState = () => {
      gsap.set(row, {
        height: showStudyNav ? 'auto' : 0,
        autoAlpha: showStudyNav ? 1 : 0,
      })
      gsap.set(button, {
        y: showStudyNav ? 0 : -4,
        // No scale shift: scaling the reference would move its right edge and
        // make the fading flyout drift sideways during the handoff.
        scale: 1,
        autoAlpha: showStudyNav ? 1 : 0,
      })
    }

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Set the initial state without animating on mount.
      if (firstRun || showStudyNav === previouslyVisible) {
        setFinalState()
        return
      }

      if (showStudyNav) {
        gsap
          .timeline({ defaults: { ease: 'sine.out', overwrite: 'auto' } })
          .to(
            row,
            { height: 'auto', autoAlpha: 1, duration: NAV_HANDOFF_DURATION },
            0,
          )
          .to(
            button,
            {
              y: 0,
              scale: 1,
              autoAlpha: 1,
              duration: NAV_HANDOFF_DURATION,
            },
            0,
          )
      } else {
        gsap
          .timeline({
            defaults: { ease: NAV_HANDOFF_EASE, overwrite: 'auto' },
          })
          .to(
            button,
            {
              y: -4,
              autoAlpha: 0,
              duration: NAV_HANDOFF_DURATION,
            },
            0,
          )
          .to(
            row,
            { height: 0, autoAlpha: 0, duration: NAV_HANDOFF_DURATION },
            0,
          )
      }
    })

    mm.add('(prefers-reduced-motion: reduce)', setFinalState)

    // Kill, rather than revert, so an interrupted transition continues from
    // wherever it was instead of snapping back to its pre-tween state.
    return () => mm.kill()
  }, [showStudyNav, discoveryMode])

  useLayoutEffect(() => {
    const panel = flyoutPanel
    if (!panel) return

    const firstRun = wasFlyoutOpen.current === null
    const previouslyOpen = wasFlyoutOpen.current ?? false
    wasFlyoutOpen.current = flyoutOpen

    const setFinalState = () => {
      gsap.set(panel, {
        autoAlpha: flyoutOpen ? 1 : 0,
        // Move in from the right so the panel never crosses over the rail.
        x: flyoutOpen ? 0 : 8,
        scale: flyoutOpen ? 1 : 0.98,
        pointerEvents: flyoutOpen ? 'auto' : 'none',
      })
    }

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (firstRun || flyoutOpen === previouslyOpen) {
        setFinalState()
        return
      }

      if (flyoutOpen) {
        gsap.to(panel, {
          autoAlpha: 1,
          x: 0,
          scale: 1,
          duration: 0.18,
          ease: 'sine.out',
          overwrite: 'auto',
          pointerEvents: 'auto',
        })
      } else {
        // Keep the exit fade-dominant: the panel stays visually still and
        // simply dissolves, then resets off to the right while hidden so the
        // next open still enters from the right.
        gsap
          .timeline({ defaults: { overwrite: 'auto' } })
          .to(panel, {
            autoAlpha: 0,
            duration: NAV_HANDOFF_DURATION,
            ease: NAV_HANDOFF_EASE,
            pointerEvents: 'none',
          })
          .set(panel, { x: 8, scale: 0.98 })
      }
    })

    mm.add('(prefers-reduced-motion: reduce)', setFinalState)

    return () => mm.kill()
  }, [flyoutOpen, flyoutPanel])

  const isActive = (href: string) =>
    activeRoute === href ||
    (href === DIARY_LIBRARY_ROUTE &&
      activeRoute?.startsWith(`${DIARY_LIBRARY_ROUTE}/`) === true)

  // Choosing a section commits the change, then lets the floating nav fade
  // away instead of lingering over the new section.
  const selectFlyoutItem = (id: string) => {
    onSelectSection(id)
    setFlyoutOpen(false)
  }

  // Restore hands the visible flyout to the morph layer. The real panel is
  // closed immediately; the ghost shell carries the visual until it lands on
  // the fixed nav. Reduced motion (or a missing panel) takes the direct path.
  const restoreStudyNav = () => {
    if (
      onRestoreStudyNav &&
      flyoutPanel &&
      flyoutOpen &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      onRestoreStudyNav({
        from: toNavRect(flyoutPanel.getBoundingClientRect()),
        flyoutHtml: flyoutPanel.innerHTML,
      })
    } else {
      onShowStudyNav?.()
    }
    setFlyoutOpen(false)
  }

  return (
    <>
      {isInNavDiscover ? (
        <div
          ref={restoreRowRef}
          className="sidebar-study-restore-row"
          aria-hidden={!showStudyNav}
        >
          <div className="sidebar-study-restore-inner">
            <button
              ref={setRestoreButton}
              type="button"
              className="sidebar-study-restore"
              aria-label="Show study navigation"
              title="Show study navigation"
              tabIndex={showStudyNav ? 0 : -1}
              {...getReferenceProps({ onClick: restoreStudyNav })}
            >
              <WuIcon icon="wm-space-dashboard" style={{ fontSize: 20 }} />
            </button>
          </div>
        </div>
      ) : null}

      <FloatingPortal>
        <div
          {...getFloatingProps()}
          ref={setFloatingPosition}
          className="study-flyout-position"
          style={floatingStyles}
          aria-hidden={!flyoutOpen}
        >
          <div ref={setFlyoutPanel} className="study-flyout">
            <div className="study-flyout-header">
              <div className="study-flyout-title-row">
                <div className="study-flyout-title">{studyTitle}</div>
                {isInSectionDiscover ? (
                  <button
                    type="button"
                    className="study-flyout-open"
                    aria-label="Expand study navigation"
                    title="Expand study navigation"
                    onClick={restoreStudyNav}
                  >
                    <WuIcon
                      icon="wm-left-panel-open"
                      style={{ fontSize: 18 }}
                    />
                  </button>
                ) : null}
              </div>
              <span className="study-flyout-status">Active</span>
            </div>

            <nav className="study-flyout-nav" aria-label="Study sections">
              {STUDY_NAV_GROUPS.map((group) => (
                <div
                  className="study-flyout-group"
                  key={group.label ?? group.items[0].id}
                >
                  {group.label ? (
                    <div className="study-flyout-group-label">
                      {group.label}
                    </div>
                  ) : null}
                  {group.items.map((item) => (
                    <FlyoutRow
                      key={item.id}
                      item={item}
                      active={activeSection === item.id}
                      onSelect={() => selectFlyoutItem(item.id)}
                    />
                  ))}
                </div>
              ))}

              <div className="study-flyout-bottom">
                {STUDY_BOTTOM_NAV.map((item) => (
                  <FlyoutRow
                    key={item.id}
                    item={item}
                    active={activeSection === item.id}
                    onSelect={() => selectFlyoutItem(item.id)}
                  />
                ))}
              </div>
            </nav>
          </div>
        </div>
      </FloatingPortal>

      <WuSidebarContent>
        <WuSidebarMenu>
          <WuSidebarItem
            Icon={<WuIcon icon="wm-home" />}
            isActive={isActive('#/home')}
          >
            <a href="#/home">Home</a>
          </WuSidebarItem>
          <WuSidebarGroup label="UX Research">
            <WuSidebarItem
              Icon={<WuIcon icon="wm-experiment" />}
              isActive={isActive('#/ux-research/usability-tests')}
            >
              <a href="#/ux-research/usability-tests">Usability tests</a>
            </WuSidebarItem>
          </WuSidebarGroup>
          <WuSidebarGroup label="Qualitative Research">
            <WuSidebarItem
              Icon={<WuIcon icon="wm-record-voice-over" />}
              isActive={isActive('#/qualitative-research/interviews')}
            >
              <a href="#/qualitative-research/interviews">Interviews</a>
            </WuSidebarItem>
            <WuSidebarItem
              Icon={<WuIcon icon="wm-groups-2" />}
              isActive={isActive('#/qualitative-research/focus-groups')}
            >
              <a href="#/qualitative-research/focus-groups">Focus groups</a>
            </WuSidebarItem>
            <WuSidebarItem
              ref={isInSectionDiscover ? setDiariesItem : undefined}
              className={
                isInSectionDiscover ? 'sidebar-diaries-target' : undefined
              }
              {...(isInSectionDiscover ? getReferenceProps() : {})}
              Icon={<WuIcon icon="wm-auto-stories" />}
              isActive={isActive('#/qualitative-research/diaries')}
            >
              <a href="#/qualitative-research/diaries">Diaries</a>
              {isInSectionDiscover && showStudyNav ? (
                <span className="sidebar-diaries-affordance" aria-hidden="true">
                  <WuIcon
                    icon="wm-left-panel-open"
                    style={{ fontSize: 14 }}
                  />
                </span>
              ) : null}
            </WuSidebarItem>
          </WuSidebarGroup>
        </WuSidebarMenu>
      </WuSidebarContent>

      <WuSidebarFooter>
        <WuSidebarMenu>
          <WuSidebarItem
            Icon={<WuIcon icon="wm-crowdsource" />}
            isActive={isActive('#/panels')}
          >
            <a href="#/panels">Panels</a>
          </WuSidebarItem>
          <WuSidebarItem
            Icon={<WuIcon icon="wm-insert-chart" />}
            isActive={isActive('#/analytics')}
          >
            <a href="#/analytics">Analytics</a>
          </WuSidebarItem>
          <WuSidebarItem
            Icon={<WuIcon icon="wm-settings" />}
            isActive={isActive('#/settings')}
          >
            <a href="#/settings">Settings</a>
          </WuSidebarItem>
        </WuSidebarMenu>
      </WuSidebarFooter>
    </>
  )
}
