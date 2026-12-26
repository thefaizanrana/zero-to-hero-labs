import {
  Check,
  ChevronRight,
  CircleStop,
  Copy,
  MessageSquarePlus,
  Pencil,
  Paperclip,
  Pin,
  Search,
  Send,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { useOrganization } from '../../app/providers/organization-context'
import { demoTransactions } from '../../data/demoData'
import { demoDocuments } from '../documents/demoDocuments'
import { buildBusinessContext } from './context'
import { mockAIProvider } from './providers'
import type { ApprovedTransactionRecord } from './financial'
import type { AssistantConversation, AssistantMessage } from './types'

const demoTransactionsAsRecords: ApprovedTransactionRecord[] = demoTransactions.map((transaction, index) => ({
  id: `demo-tx-${index + 1}`,
  transactionType: transaction.amount >= 0 ? 'income' : 'expense',
  amount: Math.abs(transaction.amount).toFixed(4),
  currency: 'USD',
  transactionDate: `2026-12-${17 - index}`.padEnd(10, '0'),
  vendorName: transaction.name,
  approvalStatus: 'approved',
  isDemo: true,
}))

const initialConversation: AssistantConversation = {
  id: 'demo-conversation',
  title: 'December business review',
  pinned: true,
  updatedAt: '2026-12-18T10:30:00Z',
  messages: [
    {
      id: 'welcome',
      role: 'assistant',
      content: 'I’m your business assistant. Ask about approved financial records, document status, or operational priorities. This workspace is currently using clearly labeled demo data.',
      createdAt: '2026-12-18T10:30:00Z',
      sources: [],
      status: 'complete',
    },
  ],
}

export function AssistantPage() {
  const { activeOrganization } = useOrganization()
  const [conversations, setConversations] = useState<AssistantConversation[]>([initialConversation])
  const [activeId, setActiveId] = useState(initialConversation.id)
  const [conversationSearch, setConversationSearch] = useState('')
  const [question, setQuestion] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [feedback, setFeedback] = useState<Record<string, 'helpful' | 'not-helpful'>>({})
  const [attachmentName, setAttachmentName] = useState('')
  const abortRef = useRef<AbortController | null>(null)

  const activeConversation = conversations.find((conversation) => conversation.id === activeId) ?? conversations[0]
  const visibleConversations = conversations
    .filter((conversation) => !conversationSearch || conversation.title.toLowerCase().includes(conversationSearch.toLowerCase()))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt))

  const context = useMemo(() => buildBusinessContext({
    organizationId: activeOrganization?.organization_id ?? '00000000-0000-4000-8000-000000000000',
    organizationName: activeOrganization?.organizations.name ?? 'Demo Workspace',
    currency: 'USD',
    dateFrom: '2026-12-01',
    dateTo: '2026-12-31',
    transactions: demoTransactionsAsRecords,
    documents: demoDocuments,
    dataMode: 'demo',
  }), [activeOrganization])

  function newConversation() {
    const now = new Date().toISOString()
    const conversation: AssistantConversation = {
      id: `conversation-${Date.now()}`,
      title: 'New conversation',
      pinned: false,
      updatedAt: now,
      messages: [{
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: 'What would you like to understand about this demo business?',
        createdAt: now,
        sources: [],
        status: 'complete',
      }],
    }
    setConversations((current) => [conversation, ...current])
    setActiveId(conversation.id)
  }

  function renameConversation(conversationId: string) {
    const title = window.prompt('Rename conversation')
    if (!title?.trim()) return
    setConversations((current) => current.map((conversation) => conversation.id === conversationId
      ? { ...conversation, title: title.trim(), updatedAt: new Date().toISOString() }
      : conversation))
  }

  function togglePin(conversationId: string) {
    setConversations((current) => current.map((conversation) => conversation.id === conversationId
      ? { ...conversation, pinned: !conversation.pinned, updatedAt: new Date().toISOString() }
      : conversation))
  }

  function deleteConversation(conversationId: string) {
    setConversations((current) => current.filter((conversation) => conversation.id !== conversationId))
    if (activeId === conversationId) setActiveId(conversations.find((conversation) => conversation.id !== conversationId)?.id ?? '')
  }

  async function sendMessage(value?: string) {
    const message = (value ?? question).trim()
    if (!message || streaming || !activeConversation) return
    setQuestion('')

    const now = new Date().toISOString()
    const userMessage: AssistantMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: message,
      createdAt: now,
      sources: [],
      status: 'complete',
    }
    const assistantId = `assistant-${Date.now()}`
    setConversations((current) => current.map((conversation) => conversation.id === activeId
      ? {
          ...conversation,
          title: conversation.title === 'New conversation' ? message.slice(0, 42) : conversation.title,
          updatedAt: now,
          messages: [
            ...conversation.messages,
            userMessage,
            { id: assistantId, role: 'assistant', content: '', createdAt: now, sources: context.sources.slice(0, 4), status: 'streaming' },
          ],
        }
      : conversation))

    setStreaming(true)
    const controller = new AbortController()
    abortRef.current = controller
    await mockAIProvider.stream({
      messages: [
        ...activeConversation.messages.map((item) => ({ role: item.role, content: item.content })),
        { role: 'user', content: message },
      ],
      context,
    }, (chunk) => {
      setConversations((current) => current.map((conversation) => conversation.id === activeId
        ? {
            ...conversation,
            messages: conversation.messages.map((item) => item.id === assistantId
              ? { ...item, content: item.content + chunk }
              : item),
          }
        : conversation))
    }, controller.signal)
    setConversations((current) => current.map((conversation) => conversation.id === activeId
      ? {
          ...conversation,
          messages: conversation.messages.map((item) => item.id === assistantId ? { ...item, status: 'complete' } : item),
        }
      : conversation))
    setStreaming(false)
  }

  function stopGeneration() {
    abortRef.current?.abort()
    setStreaming(false)
  }

  async function copyAnswer(content: string) {
    await navigator.clipboard.writeText(content)
  }

  const suggestedQuestions = [
    'How much did we spend this month?',
    'Which supplier received the most money?',
    'Which documents need review?',
  ]

  return (
    <div className="grid h-[calc(100vh-72px)] min-h-[620px] grid-cols-1 overflow-hidden bg-white lg:grid-cols-[250px_minmax(0,1fr)_280px]">
      <aside className="hidden border-r border-slate-200/80 bg-[#fafafb] p-3 lg:flex lg:flex-col">
        <button type="button" onClick={newConversation} className="flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 text-xs font-semibold text-white hover:bg-indigo-700">
          <MessageSquarePlus size={16} />New conversation
        </button>
        <div className="relative mt-3">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={conversationSearch}
            onChange={(event) => setConversationSearch(event.target.value)}
            placeholder="Search conversations"
            aria-label="Search conversations"
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs outline-none focus:border-indigo-300"
          />
        </div>
        <nav className="mt-4 flex-1 space-y-1 overflow-y-auto" aria-label="Conversation history">
          {visibleConversations.map((conversation) => (
            <div key={conversation.id} className={`group flex items-center rounded-xl ${activeId === conversation.id ? 'bg-white shadow-sm ring-1 ring-slate-200' : 'hover:bg-white'}`}>
              <button type="button" onClick={() => setActiveId(conversation.id)} className="min-w-0 flex-1 px-3 py-2.5 text-left">
                <span className="flex items-center gap-1.5">
                  {conversation.pinned && <Pin size={11} className="text-indigo-500" />}
                  <span className="truncate text-xs font-semibold text-slate-700">{conversation.title}</span>
                </span>
              </button>
              <button type="button" onClick={() => togglePin(conversation.id)} aria-label={conversation.pinned ? 'Unpin conversation' : 'Pin conversation'} className="hidden rounded p-1 text-slate-400 group-hover:block"><Pin size={12} /></button>
              <button type="button" onClick={() => renameConversation(conversation.id)} aria-label="Rename conversation" className="hidden rounded p-1 text-slate-400 group-hover:block"><Pencil size={12} /></button>
              <button type="button" onClick={() => deleteConversation(conversation.id)} aria-label="Delete conversation" className="mr-1 hidden rounded p-1 text-slate-400 hover:text-rose-500 group-hover:block"><Trash2 size={12} /></button>
            </div>
          ))}
        </nav>
      </aside>

      <main className="flex min-w-0 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200/80 px-4 sm:px-6">
          <div>
            <h1 className="text-sm font-semibold text-slate-900">AI Business Brain</h1>
            <p className="mt-0.5 text-[11px] text-slate-400">DEMO CONTEXT · Mock provider</p>
          </div>
          <button type="button" onClick={newConversation} className="rounded-lg border border-slate-200 p-2 text-slate-500 lg:hidden" aria-label="New conversation"><MessageSquarePlus size={16} /></button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
          <div className="mx-auto max-w-[760px] space-y-5">
            {activeConversation?.messages.map((message) => (
              <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[88%] ${message.role === 'user' ? 'rounded-2xl rounded-br-md bg-slate-900 px-4 py-3 text-sm text-white' : 'pr-2 text-sm leading-6 text-slate-700'}`}>
                  {message.role === 'assistant' && (
                    <span className="mb-2 grid h-7 w-7 place-items-center rounded-lg bg-indigo-50 text-indigo-600"><Check size={14} /></span>
                  )}
                  <p className="whitespace-pre-wrap">{message.content || (message.status === 'streaming' ? 'Thinking…' : '')}</p>
                  {message.status === 'streaming' && <button type="button" onClick={stopGeneration} className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-slate-500"><CircleStop size={14} />Stop</button>}
                  {message.role === 'assistant' && message.status === 'complete' && message.sources.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {message.sources.map((source) => (
                        <span key={source.id} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left text-[11px] text-slate-500" title={source.detail}>
                          {source.title}
                        </span>
                      ))}
                    </div>
                  )}
                  {message.role === 'assistant' && message.status === 'complete' && message.id !== 'welcome' && (
                    <div className="mt-3 flex gap-1">
                      <button type="button" onClick={() => void copyAnswer(message.content)} aria-label="Copy answer" className="rounded p-1.5 text-slate-400 hover:bg-slate-50"><Copy size={13} /></button>
                      <button type="button" onClick={() => setFeedback((current) => ({ ...current, [message.id]: 'helpful' }))} aria-label="Helpful answer" className={`rounded p-1.5 ${feedback[message.id] === 'helpful' ? 'text-indigo-600' : 'text-slate-400 hover:bg-slate-50'}`}><ThumbsUp size={13} /></button>
                      <button type="button" onClick={() => setFeedback((current) => ({ ...current, [message.id]: 'not-helpful' }))} aria-label="Not helpful answer" className={`rounded p-1.5 ${feedback[message.id] === 'not-helpful' ? 'text-indigo-600' : 'text-slate-400 hover:bg-slate-50'}`}><ThumbsDown size={13} /></button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {activeConversation?.messages.length === 1 && (
          <div className="mx-auto flex w-full max-w-[760px] flex-wrap gap-2 px-4 pb-3 sm:px-8">
            {suggestedQuestions.map((suggestion) => (
              <button key={suggestion} type="button" onClick={() => void sendMessage(suggestion)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 hover:border-indigo-200 hover:text-indigo-600">{suggestion}</button>
            ))}
          </div>
        )}

        <div className="border-t border-slate-100 px-4 py-4 sm:px-8">
          <div className="mx-auto flex max-w-[760px] items-end gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
            <label className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl text-slate-400 hover:bg-slate-50" title={attachmentName || 'Attach evidence'}>
              <Paperclip size={17} />
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                className="sr-only"
                onChange={(event) => setAttachmentName(event.target.files?.[0]?.name ?? '')}
              />
            </label>
            <textarea
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  void sendMessage()
                }
              }}
              rows={1}
              maxLength={2000}
              placeholder="Ask about your business"
              aria-label="Message AI Business Brain"
              className="max-h-28 min-h-9 flex-1 resize-none px-1 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400"
            />
            <button type="button" onClick={() => void sendMessage()} disabled={!question.trim() || streaming} aria-label="Send message" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white disabled:bg-slate-200"><Send size={16} /></button>
          </div>
        </div>
      </main>

      <aside className="hidden overflow-y-auto border-l border-slate-200/80 bg-[#fafafb] p-5 xl:block">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">Business context</h2>
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3">
          <p className="text-[11px] text-slate-400">Organization</p>
          <p className="mt-1 text-sm font-semibold text-slate-800">{context.organizationName}</p>
          <p className="mt-2 text-[11px] text-slate-400">Period · {context.dateRange.from} to {context.dateRange.to}</p>
        </div>
        <div className="mt-5">
          <p className="text-xs font-semibold text-slate-700">Verified facts</p>
          <div className="mt-2 space-y-2">
            {context.verifiedFacts.map((fact) => (
              <div key={fact} className="flex gap-2 text-[11px] leading-4 text-slate-500">
                <Check size={13} className="mt-0.5 shrink-0 text-emerald-500" />
                {fact}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-5">
          <p className="text-xs font-semibold text-slate-700">Sources</p>
          <div className="mt-2 space-y-2">
            {context.sources.slice(0, 5).map((source) => (
              <button key={source.id} type="button" className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-left">
                <span className="min-w-0">
                  <span className="block truncate text-[11px] font-semibold text-slate-700">{source.title}</span>
                  <span className="mt-0.5 block text-[10px] text-slate-400">{source.isDemo ? 'DEMO SOURCE' : source.detail}</span>
                </span>
                <ChevronRight size={13} className="shrink-0 text-slate-300" />
              </button>
            ))}
          </div>
        </div>
      </aside>
    </div>
  )
}
