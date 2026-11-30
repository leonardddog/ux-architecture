import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import {
  NAV_HANDOFF_EASE,
  NAV_MORPH_DURATION,
  NAV_MORPH_FIXED_DELAY,
  NAV_MORPH_FLYOUT_FADE,
  type StudyNavMorphSnapshot,
} from '../data/navMotion'

const FLYOUT_SHADOW =
  '0 0 0 1px rgba(27, 51, 128, 0.08), 0 8px 24px rgba(27, 51, 128, 0.12), 0 2px 6px rgba(27, 51, 128, 0.06)'
const FIXED_SHADOW =
  '0 0 0 0 rgba(27, 51, 128, 0), 2px 0 32px 0 rgba(27, 51, 128, 0.04), 0 0 0 0 rgba(27, 51, 128, 0)'

/**
 * A short-lived shell that visually carries the study nav from its floating
 * preview to the fixed sidebar. The real flyout and aside stay in their normal
 * component trees; this only owns the shared-element handoff.
 */
export function StudyNavMorph({
  snapshot,
  onComplete,
}: {
  snapshot: StudyNavMorphSnapshot
  onComplete: () => void
}) {
  const shellRef = useRef<HTMLDivElement>(null)
  const flyoutRef = useRef<HTMLDivElement>(null)
  const fixedRef = useRef<HTMLDivElement>(null)
  const onCompleteRef = useRef(onComplete)

  useLayoutEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useLayoutEffect(() => {
    const shell = shellRef.current
    const flyout = flyoutRef.current
    const fixed = fixedRef.current
    if (!shell || !flyout || !fixed) return

    shell.setAttribute('inert', '')

    gsap.set(shell, {
      left: snapshot.from.x,
      top: snapshot.from.y,
      width: snapshot.from.width,
      height: snapshot.from.height,
      autoAlpha: 1,
      borderRadius: 8,
      borderRightWidth: 0,
      borderRightColor: 'rgba(27, 51, 128, 0.08)',
      boxShadow: FLYOUT_SHADOW,
    })
    gsap.set(flyout, {
      autoAlpha: 1,
      x: 0,
      scale: 1,
      overflow: 'hidden',
      pointerEvents: 'none',
    })
    gsap.set(fixed, {
      autoAlpha: 0,
      pointerEvents: 'none',
    })

    const timeline = gsap.timeline({
      defaults: { overwrite: 'auto' },
      onComplete: () => onCompleteRef.current(),
    })

    timeline
      .to(
        shell,
        {
          left: snapshot.to.x,
          top: snapshot.to.y,
          width: snapshot.to.width,
          height: snapshot.to.height,
          borderRadius: 0,
          borderRightWidth: 1,
          boxShadow: FIXED_SHADOW,
          duration: NAV_MORPH_DURATION,
          ease: NAV_HANDOFF_EASE,
        },
        0,
      )
      .to(
        flyout,
        {
          autoAlpha: 0,
          duration: NAV_MORPH_FLYOUT_FADE,
          ease: 'sine.in',
          pointerEvents: 'none',
        },
        0,
      )
      .to(
        fixed,
        {
          autoAlpha: 1,
          duration: NAV_MORPH_DURATION - NAV_MORPH_FIXED_DELAY,
          ease: 'sine.out',
          pointerEvents: 'none',
        },
        NAV_MORPH_FIXED_DELAY,
      )

    return () => {
      timeline.kill()
    }
  }, [snapshot])

  return createPortal(
    <div
      ref={shellRef}
      className="study-nav-morph"
      data-study-nav-morph=""
      aria-hidden="true"
    >
      <div
        ref={flyoutRef}
        className="study-flyout study-nav-morph-content study-nav-morph-content--flyout"
        style={{
          width: snapshot.from.width,
          height: snapshot.from.height,
          maxHeight: 'none',
          overflow: 'hidden',
        }}
        dangerouslySetInnerHTML={{ __html: snapshot.flyoutHtml }}
      />
      <div
        ref={fixedRef}
        className="diary-study-aside-inner study-nav-morph-content study-nav-morph-content--fixed"
        style={{
          width: snapshot.to.width,
          minWidth: 0,
          // Fill the shell throughout the morph so the pinned footer follows
          // the shrinking panel instead of leaving a blank strip at the bottom.
          height: '100%',
        }}
        dangerouslySetInnerHTML={{ __html: snapshot.fixedHtml }}
      />
    </div>,
    document.body,
  )
}
