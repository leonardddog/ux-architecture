/** Shared timing for handing the study nav from its floating preview to the
 * fixed sidebar. Keep in sync with the CSS variables in `src/index.css`. */
export const NAV_HANDOFF_DURATION = 0.24
export const NAV_HANDOFF_EASE = 'sine.inOut'

export type StudyNavDiscovery = 'in-nav-discover' | 'in-section-discover'

export const DEFAULT_STUDY_NAV_DISCOVERY: StudyNavDiscovery =
  'in-section-discover'

/** The shell morph runs slightly longer than the width reveal so the real
 * fixed nav is fully opaque (80ms delay + 200ms fade) when the ghost lands. */
export const NAV_MORPH_DURATION = 0.28
export const NAV_MORPH_FLYOUT_FADE = 0.14
export const NAV_MORPH_FIXED_DELAY = 0.08

export type NavRect = {
  x: number
  y: number
  width: number
  height: number
}

export type StudyNavMorphSource = {
  from: NavRect
  flyoutHtml: string
}

export type StudyNavMorphSnapshot = StudyNavMorphSource & {
  id: number
  to: NavRect
  fixedHtml: string
}

export function toNavRect(rect: DOMRect): NavRect {
  return {
    x: rect.x,
    y: rect.y,
    width: rect.width,
    height: rect.height,
  }
}
