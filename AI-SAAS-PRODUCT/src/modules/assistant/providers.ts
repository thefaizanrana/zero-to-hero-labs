import type { ChatRequest } from './types'

export interface AIProvider {
  readonly name: 'mock'
  complete(request: ChatRequest): Promise<string>
  stream(request: ChatRequest, onChunk: (chunk: string) => void, signal?: AbortSignal): Promise<void>
}

export const mockAIProvider: AIProvider = {
  name: 'mock',
  async complete(request) {
    const question = request.messages.at(-1)?.content.toLowerCase() ?? ''
    if (question.includes('spend') || question.includes('expense')) {
      return 'Using the demo monthly expense context, recorded expenses are $36,200. These are clearly labeled demo values, not customer financial data.'
    }
    if (question.includes('revenue') || question.includes('income')) {
      return 'Using the demo monthly income context, recorded income is $72,000. This is a demo calculation, not a verified customer result.'
    }
    if (question.includes('document') || question.includes('invoice')) {
      return 'The demo context includes one document awaiting review and one approved document. No real document provider or live database was used.'
    }
    return 'I can only describe the authorized demo context in this development mode. No real AI provider is configured, and no live financial conclusion is being generated.'
  },
  async stream(request, onChunk, signal) {
    const answer = await this.complete(request)
    for (const word of answer.split(' ')) {
      if (signal?.aborted) return
      onChunk(`${word} `)
      await new Promise((resolve) => globalThis.setTimeout(resolve, 18))
    }
  },
}
