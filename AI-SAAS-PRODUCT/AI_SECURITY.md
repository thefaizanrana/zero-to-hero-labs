# AI security

- User access is authenticated before server-side AI requests.
- Organization membership is rechecked in SQL and in the Edge Function.
- Only approved financial transactions and approved documents are included.
- The model receives no unrestricted SQL capability.
- Tool inputs use Zod validation.
- Sensitive actions require explicit confirmation and owner/admin authorization.
- Repeat execution is prevented with idempotency and status-transition triggers.
- Secrets are never read from `VITE_` variables.
- Provider API keys belong only in server/Edge environment variables.
