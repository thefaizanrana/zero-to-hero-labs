# Environment setup

Frontend `.env.local`:

```text
VITE_SUPABASE_URL=https://<20-character-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<public-publishable-key>
```

Server-only Edge variables:

```text
AI_API_KEY=<provider-secret>
AI_API_BASE_URL=<provider-v1-base-url>
AI_MODEL=<model-name>
APP_ORIGIN=<frontend-origin>
```

Never place server or provider secrets in `VITE_` variables.
