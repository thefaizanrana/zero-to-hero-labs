# System architecture

- Frontend: React, TypeScript, Vite, Tailwind, React Router
- UI: Lucide, Recharts
- Validation: Zod and React Hook Form
- Finance: Decimal.js
- Data: Supabase PostgreSQL, Auth and Storage
- Server boundary: Supabase Edge Function
- Provider model: Provider-independent mock and OpenAI-compatible interfaces

The UI depends on organization/auth contexts. Browser code never contains service-role or AI provider secrets.
