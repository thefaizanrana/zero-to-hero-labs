# AI architecture

The AI Business Brain is modular and provider-independent:

- `src/modules/assistant/providers.ts`: provider interface and development mock
- `src/modules/assistant/context.ts`: organization-scoped evidence construction
- `src/modules/assistant/financial.ts`: deterministic decimal-safe calculations
- `src/modules/assistant/tools.ts`: typed tools
- `supabase/functions/ai-chat/index.ts`: secure server-side AI boundary
- `src/modules/assistant/AssistantPage.tsx`: premium assistant workspace

The frontend never receives private AI credentials. Real provider calls belong behind the Supabase Edge Function.
