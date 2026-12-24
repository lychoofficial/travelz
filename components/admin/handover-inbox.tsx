'use client'

import { useEffect, useMemo, useRef, useState, useTransition } from 'react'
import { ArrowLeft, CheckCircle2, Globe, SendHorizontal } from 'lucide-react'
import { toast } from 'sonner'

import { StatusBadge } from '@/components/ui/status-badge'
import { formatDate } from '@/lib/format'
import {
  adminPostConversationMessageAction,
  adminUpdateConversationAction,
} from '@/lib/auth/admin-actions'
import type { Conversation, ConversationStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

const STAFF = ['Unassigned', 'Aarav Sharma', 'Riya Kapoor', 'Meghna Das', 'Rahul Verma']

const filters: { value: 'all' | 'needs_human' | 'with_staff' | 'resolved'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'needs_human', label: 'Needs human' },
  { value: 'with_staff', label: 'With staff' },
  { value: 'resolved', label: 'Resolved' },
]

export function HandoverInbox({ initialConversations }: { initialConversations: Conversation[] }) {
  const [conversations, setConversations] = useState(initialConversations)
  const [filter, setFilter] = useState<'all' | 'needs_human' | 'with_staff' | 'resolved'>('all')
  const [activeId, setActiveId] = useState<string | null>(initialConversations[0]?.id ?? null)
  const [reply, setReply] = useState('')
  const [isSending, startSending] = useTransition()
  const threadRef = useRef<HTMLDivElement>(null)

  const visible = useMemo(
    () => conversations.filter((conversation) => filter === 'all' || conversation.status === filter),
    [conversations, filter],
  )
  const active = conversations.find((conversation) => conversation.id === activeId) ?? null

  useEffect(() => {
    const node = threadRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [active?.messages.length, activeId])

  function updateConversation(id: string, patch: Partial<Conversation>) {
    setConversations((current) =>
      current.map((conversation) => (conversation.id === id ? { ...conversation, ...patch } : conversation)),
    )
  }

  function replaceConversation(updated: Conversation) {
    setConversations((current) =>
      current.map((conversation) => (conversation.id === updated.id ? updated : conversation)),
    )
  }

  function sendReply() {
    if (!active) return
    const text = reply.trim()
    if (!text) return

    startSending(async () => {
      const result = await adminPostConversationMessageAction(active.id, text)
      if (result.ok) {
        replaceConversation(result.data as Conversation)
        setReply('')
        toast.success('Reply saved to the conversation.')
      } else if (result.code === 'unavailable') {
        updateConversation(active.id, {
          status: 'with_staff',
          messages: [
            ...active.messages,
            { id: `m-${Date.now()}`, from: 'staff', text, at: new Date().toISOString() },
          ],
        })
        setReply('')
        toast.info('Reply added for this session only — the admin API is not connected.')
      } else {
        toast.error(result.message)
      }
    })
  }

  function resolveConversation() {
    if (!active) return
    startSending(async () => {
      const result = await adminUpdateConversationAction(active.id, { status: 'resolved' })
      if (result.ok) {
        replaceConversation(result.data as Conversation)
        toast.success(`${active.customerName}'s conversation marked resolved.`)
      } else if (result.code === 'unavailable') {
        updateConversation(active.id, { status: 'resolved' })
        toast.info('Conversation resolved for this session only — the admin API is not connected.')
      } else {
        toast.error(result.message)
      }
    })
  }

  function assignConversation(owner: string) {
    if (!active) return
    const assignedTo = owner === 'Unassigned' ? null : owner
    void (async () => {
      const result = await adminUpdateConversationAction(active.id, { assignedTo })
      if (result.ok) {
        replaceConversation(result.data as Conversation)
      } else if (result.code === 'unavailable') {
        updateConversation(active.id, { assignedTo, status: assignedTo ? 'with_staff' : active.status })
      } else {
        toast.error(result.message)
      }
    })()
  }

  return (
    <div className="overflow-hidden rounded-[24px] border border-border bg-card">
      <div className="grid min-h-[560px] lg:h-[calc(100dvh-15rem)] lg:grid-cols-[330px_1fr]">
        {/* Conversation list */}
        <div className={cn('flex min-h-0 flex-col border-border lg:flex lg:border-r', active ? 'hidden lg:flex' : 'flex')}>
          <div className="border-b border-border px-5 py-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-[1.3rem] tracking-tight text-deep">Conversations</h2>
              <span className="rounded-full bg-sage px-2.5 py-1 text-[11.5px] font-semibold text-forest">
                {visible.length}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {filters.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={filter === item.value}
                  onClick={() => setFilter(item.value)}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition-colors',
                    filter === item.value ? 'bg-forest text-cream' : 'bg-sage/70 text-muted-foreground hover:text-forest',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
            {visible.length === 0 ? (
              <li className="px-5 py-10 text-center text-[13px] text-muted-foreground">
                No conversations in this view.
              </li>
            ) : (
              visible.map((conversation) => (
                <li key={conversation.id}>
                  <button
                    type="button"
                    onClick={() => setActiveId(conversation.id)}
                    aria-current={conversation.id === activeId ? 'true' : undefined}
                    className={cn(
                      'w-full border-l-2 px-5 py-4 text-left transition-colors',
                      conversation.id === activeId
                        ? 'border-lime bg-sage/60'
                        : 'border-transparent hover:bg-sage/30',
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[13.5px] font-semibold text-deep">{conversation.customerName}</p>
                      <StatusBadge status={conversation.status} />
                    </div>
                    <p className="mt-1.5 line-clamp-1 text-[12.5px] text-charcoal/75">{conversation.subject}</p>
                    <p className="mt-2 text-[11px] text-muted-foreground">
                      {conversation.channel === 'whatsapp' ? 'WhatsApp' : 'Website chat'} · waiting since{' '}
                      {formatDate(conversation.waitingSince, { hour: 'numeric', minute: '2-digit' })}
                    </p>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>

        {/* Thread */}
        <div className={cn('flex min-h-0 flex-col lg:flex', active ? 'flex' : 'hidden lg:flex')}>
          {active ? (
            <>
              <div className="border-b border-border px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setActiveId(null)}
                      className="mb-2 inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground lg:hidden"
                    >
                      <ArrowLeft className="size-3.5" aria-hidden="true" />
                      All conversations
                    </button>
                    <h3 className="font-serif text-[1.4rem] leading-tight tracking-tight text-deep">
                      {active.customerName}
                    </h3>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted-foreground">
                      <span>{active.phone}</span>
                      <span className="inline-flex items-center gap-1">
                        <Globe className="size-3.5" aria-hidden="true" />
                        {active.channel === 'whatsapp' ? 'WhatsApp' : 'Website chat'}
                      </span>
                      <span>{active.subject}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor="handover-owner" className="sr-only">
                      Assign conversation
                    </label>
                    <select
                      id="handover-owner"
                      value={active.assignedTo ?? 'Unassigned'}
                      onChange={(event) => assignConversation(event.target.value)}
                      className="h-9 rounded-lg border border-border bg-background px-2.5 text-[12.5px] font-medium text-charcoal focus:border-forest focus:outline-none"
                    >
                      {STAFF.map((member) => (
                        <option key={member} value={member}>
                          {member === 'Unassigned' ? 'Unassigned' : `Assign: ${member}`}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={resolveConversation}
                      disabled={active.status === 'resolved'}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-forest px-3 text-[12.5px] font-semibold text-cream transition-colors hover:bg-deep disabled:opacity-50"
                    >
                      <CheckCircle2 className="size-4" aria-hidden="true" />
                      Resolve
                    </button>
                  </div>
                </div>
              </div>

              <div ref={threadRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-background/60 px-5 py-5">
                {active.messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn('flex', message.from === 'staff' ? 'justify-end' : 'justify-start')}
                  >
                    <div className="max-w-[82%]">
                      <p
                        className={cn(
                          'mb-1 text-[10.5px] font-semibold tracking-[0.12em] uppercase',
                          message.from === 'staff' ? 'text-right text-forest' : 'text-muted-foreground',
                        )}
                      >
                        {message.from === 'staff'
                          ? active.assignedTo ?? 'Staff'
                          : message.from === 'ai'
                            ? 'Travel OS Concierge'
                            : active.customerName}
                      </p>
                      <p
                        className={cn(
                          'rounded-2xl px-4 py-3 text-[13px] leading-relaxed',
                          message.from === 'staff'
                            ? 'rounded-br-md bg-forest text-cream'
                            : message.from === 'ai'
                              ? 'rounded-bl-md border border-forest/10 bg-sage text-forest'
                              : 'rounded-bl-md border border-border bg-card text-charcoal',
                        )}
                      >
                        {message.text}
                      </p>
                      <p
                        className={cn(
                          'mt-1 text-[10.5px] text-muted-foreground',
                          message.from === 'staff' && 'text-right',
                        )}
                      >
                        {formatDate(message.at, { hour: 'numeric', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-border p-4">
                <form
                  onSubmit={(event) => {
                    event.preventDefault()
                    sendReply()
                  }}
                >
                  <label htmlFor="handover-reply" className="sr-only">
                    Reply to {active.customerName}
                  </label>
                  <textarea
                    id="handover-reply"
                    rows={2}
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    placeholder={`Reply to ${active.customerName.split(' ')[0]}…`}
                    className="w-full resize-none rounded-2xl border border-input bg-card px-4 py-3 text-[13px] leading-relaxed text-charcoal placeholder:text-mist focus:border-forest focus:ring-2 focus:ring-forest/15 focus:outline-none"
                  />
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] text-muted-foreground">
                      Replies are stored on the conversation thread by the admin API.
                    </p>
                    <button
                      type="submit"
                      disabled={!reply.trim() || isSending}
                      className="inline-flex h-10 items-center gap-2 rounded-xl bg-forest px-4 text-[13px] font-semibold text-cream transition-colors hover:bg-deep disabled:opacity-50"
                    >
                      {isSending ? 'Sending…' : 'Send reply'}
                      <SendHorizontal className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
              <p className="font-serif text-2xl text-deep">Select a conversation</p>
              <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
                Conversations escalated from the Travel OS Concierge appear here with their full history.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
