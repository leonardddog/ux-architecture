import { useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { format } from 'date-fns'
import {
  WuDatePicker,
  WuIcon,
  WuSelect,
  WuTimePicker,
  WuToggle,
} from '@npm-questionpro/wick-ui-lib'
import type { IWuIcons } from '@npm-questionpro/wick-ui-lib'

export type StudySettings = {
  title: string
  timezone: string
  deadline: string
  deadlineTime: string
  devices: {
    desktop: boolean
    tablet: boolean
    mobile: boolean
  }
  allowLateSubmissions: boolean
  autoAcceptParticipants: boolean
  emailReminders: boolean
  notifyOnResponses: boolean
  anonymizeData: boolean
}

const TIMEZONE_ITEMS = [
  { value: 'America/New_York', label: 'GMT-5 (Eastern time)' },
  { value: 'America/Chicago', label: 'GMT-6 (Central time)' },
  { value: 'America/Denver', label: 'GMT-7 (Mountain time)' },
  { value: 'America/Los_Angeles', label: 'GMT-8 (Pacific time)' },
  { value: 'Europe/London', label: 'GMT+0 (London)' },
  { value: 'Europe/Berlin', label: 'GMT+1 (Berlin)' },
]

export const DEFAULT_STUDY_SETTINGS: StudySettings = {
  title: '',
  timezone: 'America/New_York',
  deadline: '',
  deadlineTime: '12:30',
  devices: { desktop: true, tablet: true, mobile: false },
  allowLateSubmissions: false,
  autoAcceptParticipants: false,
  emailReminders: true,
  notifyOnResponses: true,
  anonymizeData: false,
}

type SettingsTabId = 'general' | 'permissions' | 'notifications' | 'integrations'

const SETTINGS_TABS: { id: SettingsTabId; label: string; icon: IWuIcons }[] = [
  { id: 'general', label: 'General', icon: 'wm-apps' },
  { id: 'permissions', label: 'Permissions', icon: 'wm-manage-accounts' },
  { id: 'notifications', label: 'Notifications', icon: 'wm-notifications-active' },
  { id: 'integrations', label: 'Integrations', icon: 'wm-extension' },
]

const DEVICE_OPTIONS: {
  id: keyof StudySettings['devices']
  label: string
  icon: IWuIcons
}[] = [
  { id: 'desktop', label: 'Desktop', icon: 'wm-computer' },
  { id: 'tablet', label: 'Tablet', icon: 'wm-tablet' },
  { id: 'mobile', label: 'Mobile', icon: 'wm-mobile' },
]

function SettingsToggle({
  id,
  title,
  description,
  checked,
  onChange,
}: {
  id: string
  title: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div className="diary-setting-row diary-setting-row--stacked">
      <span className="diary-setting-title" id={`${id}-label`}>
        {title}
      </span>
      <div className="diary-setting-toggle-line">
        <WuToggle
          checked={checked}
          onChange={onChange}
          aria-labelledby={`${id}-label`}
          aria-describedby={`${id}-description`}
        />
        <span className="diary-setting-toggle-divider" aria-hidden="true" />
        <span className="diary-setting-description" id={`${id}-description`}>
          {description}
        </span>
      </div>
    </div>
  )
}

function DeviceCard({
  label,
  icon,
  checked,
  onToggle,
}: {
  label: string
  icon: IWuIcons
  checked: boolean
  onToggle: () => void
}) {
  return (
    <div
      role="checkbox"
      aria-checked={checked}
      tabIndex={0}
      className={`diary-device-card${checked ? ' diary-device-card--selected' : ''}`}
      onClick={onToggle}
      onKeyDown={(event) => {
        if (event.key === ' ' || event.key === 'Enter') {
          event.preventDefault()
          onToggle()
        }
      }}
    >
      <span
        className={`diary-device-check${checked ? ' diary-device-check--on' : ''}`}
        aria-hidden="true"
      >
        {checked ? <WuIcon icon="wm-check" style={{ fontSize: 12 }} /> : null}
      </span>
      <span className="diary-device-card-inner">
        <WuIcon icon={icon} style={{ fontSize: 24 }} />
        <span className="diary-device-card-label">{label}</span>
      </span>
    </div>
  )
}

function SettingsSection({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="diary-settings-block">
      <h3 className="diary-settings-block-title">{title}</h3>
      {children}
    </section>
  )
}

export function DiarySettings({
  settings,
  onChange,
}: {
  settings: StudySettings
  onChange: Dispatch<SetStateAction<StudySettings>>
}) {
  const [activeTab, setActiveTab] = useState<SettingsTabId>('general')

  const update = <K extends keyof StudySettings>(
    key: K,
    value: StudySettings[K],
  ) => onChange((current) => ({ ...current, [key]: value }))

  return (
    <div className="diary-settings-layout">
      <nav className="diary-settings-nav" aria-label="Settings sections">
        {SETTINGS_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`diary-settings-nav-item${
              activeTab === tab.id ? ' diary-settings-nav-item--active' : ''
            }`}
            aria-current={activeTab === tab.id ? 'page' : undefined}
            onClick={() => setActiveTab(tab.id)}
          >
            <WuIcon icon={tab.icon} style={{ fontSize: 16 }} />
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="diary-settings-content">
        {activeTab === 'general' ? (
          <>
            <SettingsSection title="Admission">
              <div className="diary-settings-toggles">
                <SettingsToggle
                  id="settings-late-submissions"
                  title="Late submissions"
                  description="Participants can keep submitting entries after the deadline."
                  checked={settings.allowLateSubmissions}
                  onChange={(checked) => update('allowLateSubmissions', checked)}
                />
                <SettingsToggle
                  id="settings-auto-accept"
                  title="Autoaccept"
                  description="Skip manual approval so new participants can start immediately."
                  checked={settings.autoAcceptParticipants}
                  onChange={(checked) =>
                    update('autoAcceptParticipants', checked)
                  }
                />
              </div>
            </SettingsSection>

            <SettingsSection title="Entry deadline">
              <div className="diary-settings-deadline-row">
                <div className="diary-settings-deadline-field diary-settings-deadline-field--date">
                  <span className="diary-settings-label">Date</span>
                  <WuDatePicker
                    value={settings.deadline || undefined}
                    onChange={(date) =>
                      update('deadline', date ? format(date, 'yyyy-MM-dd') : '')
                    }
                    onReset={() => update('deadline', '')}
                    placeholder="Select date"
                    variant="outlined"
                    aria-label="Entry deadline date"
                  />
                </div>
                <div className="diary-settings-deadline-field diary-settings-deadline-field--time">
                  <span className="diary-settings-label">Time</span>
                  <WuTimePicker
                    time={settings.deadlineTime}
                    onChange={(event) =>
                      update('deadlineTime', event.target.value)
                    }
                    aria-label="Entry deadline time"
                  />
                </div>
                <div className="diary-settings-deadline-field diary-settings-deadline-field--timezone">
                  <span className="diary-settings-label">Timezone</span>
                  <WuSelect<(typeof TIMEZONE_ITEMS)[number]>
                    data={TIMEZONE_ITEMS}
                    accessorKey={{ value: 'value', label: 'label' }}
                    value={
                      TIMEZONE_ITEMS.find(
                        (item) => item.value === settings.timezone,
                      ) ?? TIMEZONE_ITEMS[0]
                    }
                    onSelect={(selection) => {
                      const item = Array.isArray(selection)
                        ? selection[0]
                        : selection
                      if (item) {
                        update('timezone', item.value)
                      }
                    }}
                    variant="outlined"
                    aria-label="Time zone"
                  />
                </div>
              </div>
            </SettingsSection>

            <SettingsSection title="Devices">
              <div className="diary-devices-row">
                {DEVICE_OPTIONS.map((device) => (
                  <DeviceCard
                    key={device.id}
                    label={device.label}
                    icon={device.icon}
                    checked={settings.devices[device.id]}
                    onToggle={() =>
                      update('devices', {
                        ...settings.devices,
                        [device.id]: !settings.devices[device.id],
                      })
                    }
                  />
                ))}
              </div>
            </SettingsSection>
          </>
        ) : activeTab === 'notifications' ? (
          <SettingsSection title="Notifications">
            <div className="diary-settings-toggles">
              <SettingsToggle
                id="settings-email-reminders"
                title="Email reminders"
                description="Send participants a daily reminder to complete their entries."
                checked={settings.emailReminders}
                onChange={(checked) => update('emailReminders', checked)}
              />
              <SettingsToggle
                id="settings-notify-responses"
                title="Notify on new responses"
                description="Email the research team whenever a new entry arrives."
                checked={settings.notifyOnResponses}
                onChange={(checked) => update('notifyOnResponses', checked)}
              />
            </div>
          </SettingsSection>
        ) : activeTab === 'permissions' ? (
          <SettingsSection title="Permissions">
            <div className="diary-settings-toggles">
              <SettingsToggle
                id="settings-anonymize"
                title="Anonymize participant data"
                description="Hide participant identities in exports and reports."
                checked={settings.anonymizeData}
                onChange={(checked) => update('anonymizeData', checked)}
              />
            </div>
          </SettingsSection>
        ) : (
          <SettingsSection title="Integrations">
            <p className="diary-settings-empty">
              No integrations connected yet.
            </p>
          </SettingsSection>
        )}
      </div>
    </div>
  )
}
