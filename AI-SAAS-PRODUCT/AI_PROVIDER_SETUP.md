# AI provider setup

No AI or OCR provider credentials are included.

Production OCR and AI calls must run on a server-side backend or edge function. Never expose service-role, provider, or model credentials in `VITE_` variables.

The provider interfaces are in `src/modules/documents/providers.ts`. Implement real adapters behind `OcrProvider` and `ExtractionProvider`, then configure the provider in the server environment.

The development mock provider is explicitly identified and must never be presented as a real extraction.

## AI Business Brain provider

The AI provider used by `/assistant` is `src/modules/assistant/providers.ts`. It currently provides a development mock only.

The secure server boundary is `supabase/functions/ai-chat/index.ts`. Configure it with server-only Edge secrets:

```text
AI_API_KEY=<provider-secret>
AI_API_BASE_URL=https://provider.example/v1
AI_MODEL=<model-name>
APP_ORIGIN=https://your-application.example
```

Never expose these values in `VITE_` variables or frontend source.
