import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  WuAvatar,
  WuAvatarGroup,
  WuBadge,
  WuButton,
  WuIcon,
  WuInput,
  WuMenu,
  WuMenuItem,
  WuSelect,
  WuTextarea,
} from '@npm-questionpro/wick-ui-lib'
import {
  CURRENT_USER,
  MESSAGE_ROLE_CONFIG,
  MESSAGE_ROLE_ORDER,
  MESSAGE_THREADS,
  filterThreads,
  formatMessageTime,
  getThreadMessages,
} from '../../data/diaryMessages'
import type {
  ChatMessage,
  MessageFilter,
  MessageRole,
  MessageThread,
} from '../../data/diaryMessages'
import { getParticipantInitials } from '../../data/diaryParticipants'

const FILTER_OPTIONS: Array<{ value: MessageFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
  ...MESSAGE_ROLE_ORDER.map((role) => ({
    value: role,
    label: MESSAGE_ROLE_CONFIG[role].label,
  })),
]

function RoleTag({ role }: { role: MessageRole }) {
  const config = MESSAGE_ROLE_CONFIG[role]
  return (
    <span
      className="diary-message-role-tag"
      style={{ color: config.color, background: config.background }}
    >
      {config.label}
    </span>
  )
}

function threadTitle(thread: MessageThread): string {
  return thread.title
}

function threadSubtitle(thread: MessageThread): string {
  if (thread.kind === 'group') {
    return `${thread.members.length + 1} members`
  }
  return thread.counterpartRoles
    .map((role) => MESSAGE_ROLE_CONFIG[role].label)
    .join(', ')
}

function dayLabel(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return ''
  }
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  )
  const dayDiff = Math.round(
    (startOfToday.getTime() - startOfDate.getTime()) / 86_400_000,
  )
  if (dayDiff <= 0) return 'Today'
  if (dayDiff === 1) return 'Yesterday'
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

function ThreadRow({
  thread,
  active,
  onSelect,
}: {
  thread: MessageThread
  active: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      className={`diary-message-thread${active ? ' diary-message-thread--active' : ''}`}
      onClick={onSelect}
      aria-current={active ? 'true' : undefined}
    >
      {thread.kind === 'group' ? (
        <WuAvatarGroup size="sm" maxCount={3}>
          {thread.members.map((member) => (
            <WuAvatar
              key={member.id}
              fallback={getParticipantInitials(member.name)}
            />
          ))}
        </WuAvatarGroup>
      ) : (
        <WuAvatar
          size="sm"
          fallback={getParticipantInitials(thread.title)}
        />
      )}

      <span className="diary-message-thread-body">
        <span className="diary-message-thread-top">
          <span className="diary-message-thread-title">
            {threadTitle(thread)}
          </span>
          <span className="diary-message-thread-time">
            {formatMessageTime(thread.lastMessageAt)}
          </span>
        </span>
        <span className="diary-message-thread-preview">
          {thread.lastMessageSender !== CURRENT_USER.name &&
          thread.kind === 'group'
            ? `${thread.lastMessageSender}: `
            : ''}
          {thread.lastMessageBody}
        </span>
        <span className="diary-message-thread-sub">
          {threadSubtitle(thread)}
          {thread.counterpartRoles.map((role) => (
            <RoleTag key={role} role={role} />
          ))}
        </span>
      </span>

      {thread.unread > 0 && (
        <span className="diary-message-unread" aria-label={`${thread.unread} unread`}>
          {thread.unread}
        </span>
      )}
    </button>
  )
}

function MessageBubble({
  message,
  showSender,
}: {
  message: ChatMessage
  showSender: boolean
}) {
  return (
    <div className={`diary-message-bubble-row${message.mine ? ' diary-message-bubble-row--mine' : ''}`}>
      <div className={`diary-message-bubble${message.mine ? ' diary-message-bubble--mine' : ''}`}>
        {showSender && !message.mine && (
          <span className="diary-message-sender">
            {message.senderName}
            <RoleTag role={message.senderRole} />
          </span>
        )}
        <p className="diary-message-text">{message.body}</p>
        <span className="diary-message-time">
          {new Date(message.sentAt).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
          })}
        </span>
      </div>
    </div>
  )
}

export function DiaryMessages() {
  const [filter, setFilter] = useState<MessageFilter>('all')
  const [query, setQuery] = useState('')
  const [activeThreadId, setActiveThreadId] = useState(
    MESSAGE_THREADS[0].id,
  )
  const [threads, setThreads] = useState<MessageThread[]>(MESSAGE_THREADS)
  const [messagesByThread, setMessagesByThread] = useState<
    Record<string, ChatMessage[]>
  >(() =>
    Object.fromEntries(
      MESSAGE_THREADS.map((thread) => [
        thread.id,
        getThreadMessages(thread.id),
      ]),
    ),
  )
  const [draft, setDraft] = useState('')

  const scrollRef = useRef<HTMLDivElement>(null)

  const filteredThreads = useMemo(
    () => filterThreads(threads, filter, query),
    [threads, filter, query],
  )

  const activeThread =
    threads.find((thread) => thread.id === activeThreadId) ??
    filteredThreads[0] ??
    threads[0]

  const messages = activeThread
    ? (messagesByThread[activeThread.id] ?? [])
    : []

  useEffect(() => {
    const el = scrollRef.current
    if (el) {
      el.scrollTop = el.scrollHeight
    }
  }, [activeThread?.id, messages.length])

  const selectThread = (threadId: string) => {
    setActiveThreadId(threadId)
    setThreads((current) =>
      current.map((thread) =>
        thread.id === threadId ? { ...thread, unread: 0 } : thread,
      ),
    )
  }

  const sendMessage = (event: FormEvent) => {
    event.preventDefault()
    const body = draft.trim()
    if (!body || !activeThread) {
      return
    }

    const message: ChatMessage = {
      id: `local-${Date.now()}`,
      threadId: activeThread.id,
      senderId: CURRENT_USER.id,
      senderName: CURRENT_USER.name,
      senderRole: CURRENT_USER.role,
      mine: true,
      body,
      sentAt: new Date().toISOString(),
    }

    setMessagesByThread((current) => ({
      ...current,
      [activeThread.id]: [...(current[activeThread.id] ?? []), message],
    }))
    setThreads((current) =>
      current.map((thread) =>
        thread.id === activeThread.id
          ? {
              ...thread,
              lastMessageBody: body,
              lastMessageSender: CURRENT_USER.name,
              lastMessageAt: message.sentAt,
            }
          : thread,
      ),
    )
    setDraft('')
  }

  let lastDay = ''

  return (
    <div className="diary-messages">
      <aside className="diary-messages-pane diary-messages-pane--list">
        <div className="diary-messages-tools">
          <WuInput
            variant="outlined"
            Icon={<WuIcon icon="wm-search" />}
            placeholder="Search messages"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search messages"
          />
          <div className="diary-messages-filter">
            <WuSelect<(typeof FILTER_OPTIONS)[number]>
              data={FILTER_OPTIONS}
              accessorKey={{ value: 'value', label: 'label' }}
              value={
                FILTER_OPTIONS.find((option) => option.value === filter) ??
                FILTER_OPTIONS[0]
              }
              onSelect={(selection) => {
                const item = Array.isArray(selection) ? selection[0] : selection
                if (item) {
                  setFilter(item.value)
                }
              }}
              variant="outlined"
              aria-label="Filter conversations"
            />
          </div>
        </div>

        <div className="diary-messages-threads">
          {filteredThreads.length === 0 ? (
            <p className="diary-messages-empty">
              {query.trim()
                ? 'No conversations match your search.'
                : 'No conversations in this view.'}
            </p>
          ) : (
            filteredThreads.map((thread) => (
              <ThreadRow
                key={thread.id}
                thread={thread}
                active={activeThread?.id === thread.id}
                onSelect={() => selectThread(thread.id)}
              />
            ))
          )}
        </div>
      </aside>

      <section className="diary-messages-pane diary-messages-pane--thread">
        {activeThread ? (
          <>
            <header className="diary-messages-thread-header">
              {activeThread.kind === 'group' ? (
                <WuAvatarGroup size="md" maxCount={3}>
                  {activeThread.members.map((member) => (
                    <WuAvatar
                      key={member.id}
                      fallback={getParticipantInitials(member.name)}
                    />
                  ))}
                </WuAvatarGroup>
              ) : (
                <WuAvatar
                  fallback={getParticipantInitials(activeThread.title)}
                />
              )}

              <div className="diary-messages-thread-heading">
                <h2 className="diary-messages-thread-title">
                  {threadTitle(activeThread)}
                </h2>
                <div className="diary-messages-thread-meta">
                  <span>{threadSubtitle(activeThread)}</span>
                  {activeThread.counterpartRoles.map((role) => (
                    <RoleTag key={role} role={role} />
                  ))}
                </div>
              </div>

              <div className="diary-messages-thread-actions">
                <WuBadge color="primary" size="sm">
                  <WuAvatar size="sm" fallback={getParticipantInitials(CURRENT_USER.name)} />
                </WuBadge>
                <WuMenu
                  position={{ align: 'end' }}
                  Trigger={
                    <button
                      type="button"
                      className="diary-icon-button"
                      aria-label="Conversation actions"
                    >
                      <WuIcon
                        icon="wm-more-vert"
                        style={{ fontSize: 18, color: '#545e6b' }}
                      />
                    </button>
                  }
                >
                  <WuMenuItem
                    Icon={<WuIcon icon="wm-search" style={{ fontSize: 16 }} />}
                    onClick={() => console.log('search in thread')}
                  >
                    Search in conversation
                  </WuMenuItem>
                  <WuMenuItem
                    Icon={
                      <WuIcon icon="wm-notifications-off" style={{ fontSize: 16 }} />
                    }
                    onClick={() => console.log('mute conversation')}
                  >
                    Mute notifications
                  </WuMenuItem>
                  <WuMenuItem
                    Icon={
                      <WuIcon icon="wm-person-remove" style={{ fontSize: 16 }} />
                    }
                    onClick={() => console.log('remove conversation')}
                  >
                    Remove conversation
                  </WuMenuItem>
                </WuMenu>
              </div>
            </header>

            <div className="diary-messages-scroll" ref={scrollRef}>
              {messages.map((message) => {
                const day = dayLabel(message.sentAt)
                const showDay = day !== lastDay
                lastDay = day
                return (
                  <div key={message.id}>
                    {showDay && (
                      <div className="diary-message-day">{day}</div>
                    )}
                    <MessageBubble
                      message={message}
                      showSender={activeThread.kind === 'group'}
                    />
                  </div>
                )
              })}
            </div>

            <form className="diary-messages-composer" onSubmit={sendMessage}>
              <WuTextarea
                variant="outlined"
                rows={2}
                placeholder="Write a message"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                aria-label="Write a message"
              />
              <WuButton
                type="submit"
                variant="primary"
                iconOnly
                disabled={!draft.trim()}
                aria-label="Send message"
                Icon={<WuIcon icon="wm-send" />}
              />
            </form>
          </>
        ) : (
          <p className="diary-messages-empty">Select a conversation.</p>
        )}
      </section>
    </div>
  )
}
