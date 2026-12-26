export type AssistantMessageRole = 'user' | 'assistant'

export type AssistantSource = {
  kind: 'transaction' | 'document' | 'organization' | 'calculation'
  id: string
  title: string
  detail: string
  isDemo: boolean
}

export type AssistantMessage = {
  id: string
  role: AssistantMessageRole
  content: string
  createdAt: string
  sources: AssistantSource[]
  status?: 'complete' | 'streaming' | 'error'
}

export type AssistantConversation = {
  id: string
  title: string
  pinned: boolean
  updatedAt: string
  messages: AssistantMessage[]
}

export type AIProviderName = 'mock' | 'openai-compatible'

export type ChatRequest = {
  messages: Array<{ role: AssistantMessageRole; content: string }>
  context: BusinessContext
}

export type BusinessContext = {
  organizationId: string
  organizationName: string
  currency: string
  dateRange: { from: string; to: string }
  verifiedFacts: string[]
  sources: AssistantSource[]
  dataMode: 'demo' | 'live'
}
