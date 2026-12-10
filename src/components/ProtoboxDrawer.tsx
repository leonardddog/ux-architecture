import { useState } from 'react'
import { WuDrawer, WuIcon } from '@npm-questionpro/wick-ui-lib'
import {
  DEFAULT_STUDY_NAV_DISCOVERY,
  type StudyNavDiscovery,
} from '../data/navMotion'
import {
  DEFAULT_DIARY_LOCAL_NAV,
  type DiaryLocalNavApproach,
} from '../data/studyNav'

interface ProtoboxDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  studyNavDiscovery: StudyNavDiscovery
  onStudyNavDiscoveryChange: (mode: StudyNavDiscovery) => void
  diaryLocalNav: DiaryLocalNavApproach
  onDiaryLocalNavChange: (approach: DiaryLocalNavApproach) => void
}

type SectionNavApproach = 'in-heading' | 'in-content'

const SECTION_NAV_OPTIONS: { value: SectionNavApproach; label: string }[] = [
  { value: 'in-heading', label: 'In-heading' },
  { value: 'in-content', label: 'In-content' },
]

const STUDY_NAV_DISCOVERY_OPTIONS: {
  value: StudyNavDiscovery
  label: string
}[] = [
  { value: 'in-nav-discover', label: 'In-nav discover' },
  { value: 'in-section-discover', label: 'In-section discover' },
]

const DIARY_LOCAL_NAV_OPTIONS: {
  value: DiaryLocalNavApproach
  label: string
  hidden?: boolean
}[] = [
  { value: 'in-nav', label: 'In nav', hidden: true },
  { value: 'in-diary', label: 'In diary', hidden: true },
  { value: 'in-header', label: 'In header' },
]

export function ProtoboxDrawer({
  open,
  onOpenChange,
  studyNavDiscovery = DEFAULT_STUDY_NAV_DISCOVERY,
  onStudyNavDiscoveryChange,
  diaryLocalNav = DEFAULT_DIARY_LOCAL_NAV,
  onDiaryLocalNavChange,
}: ProtoboxDrawerProps) {
  const [sectionNav, setSectionNav] = useState<SectionNavApproach>('in-content')

  return (
    <WuDrawer
      open={open}
      onOpenChange={onOpenChange}
      side="right"
      hideCloseButton
      className="protobox-drawer"
      overlayClassName="protobox-overlay"
      id="protobox-drawer"
      aria-label="Proto-Box"
    >
      <header className="protobox-header">
        <div className="protobox-heading">
          <WuIcon icon="wm-apps" aria-hidden="true" />
          <span className="protobox-title">Proto-Box</span>
        </div>
        <button
          type="button"
          className="protobox-close"
          aria-label="Close Proto-Box"
          onClick={() => onOpenChange(false)}
        >
          <WuIcon icon="wm-close" aria-hidden="true" />
        </button>
      </header>
      <div className="protobox-body">
        <section className="protobox-section" aria-labelledby="protobox-study-nav-title">
          <h2
            className="protobox-section-title"
            id="protobox-study-nav-title"
          >
            Study nav discovery
            <WuIcon
              icon="wm-help"
              className="protobox-help-icon"
              aria-hidden="true"
            />
          </h2>
          <div
            className="protobox-options"
            role="group"
            aria-labelledby="protobox-study-nav-title"
          >
            {STUDY_NAV_DISCOVERY_OPTIONS.map((option) => {
              const selected = option.value === studyNavDiscovery

              return (
                <button
                  key={option.value}
                  type="button"
                  className={`protobox-option${selected ? ' protobox-option--selected' : ''}`}
                  aria-pressed={selected}
                  onClick={() => onStudyNavDiscoveryChange(option.value)}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </section>

        <section
          className="protobox-section"
          aria-labelledby="protobox-diary-local-nav-title"
        >
          <h2
            className="protobox-section-title"
            id="protobox-diary-local-nav-title"
          >
            Diary local nav
            <WuIcon
              icon="wm-help"
              className="protobox-help-icon"
              aria-hidden="true"
            />
          </h2>
          <div
            className="protobox-options"
            role="group"
            aria-labelledby="protobox-diary-local-nav-title"
          >
            {DIARY_LOCAL_NAV_OPTIONS.filter((option) => !option.hidden).map(
              (option) => {
                const selected = option.value === diaryLocalNav

                return (
                  <button
                    key={option.value}
                    type="button"
                    className={`protobox-option${selected ? ' protobox-option--selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => onDiaryLocalNavChange(option.value)}
                  >
                    {option.label}
                  </button>
                )
              },
            )}
          </div>
        </section>

        <section
          className="protobox-section"
          aria-labelledby="protobox-section-nav-title"
        >
          <h2
            className="protobox-section-title"
            id="protobox-section-nav-title"
          >
            Section nav approach
            <WuIcon
              icon="wm-help"
              className="protobox-help-icon"
              aria-hidden="true"
            />
          </h2>
          <div
            className="protobox-options"
            role="group"
            aria-labelledby="protobox-section-nav-title"
          >
            {SECTION_NAV_OPTIONS.map((option) => {
              const selected = option.value === sectionNav

              return (
                <button
                  key={option.value}
                  type="button"
                  className={`protobox-option${selected ? ' protobox-option--selected' : ''}`}
                  aria-pressed={selected}
                  onClick={() => setSectionNav(option.value)}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </section>
      </div>
    </WuDrawer>
  )
}
