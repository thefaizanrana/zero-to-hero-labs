# Atlas OS

Atlas OS is a premium React and TypeScript foundation for an AI Business Operating System.

## Technology stack

- React 19 and TypeScript
- Vite
- Tailwind CSS
- React Router
- React Hook Form and Zod
- Recharts
- Lucide React
- Supabase (PostgreSQL, Auth, Storage)
- Vitest

## Development

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

Lint and tests:

```bash
npm run lint
npm test
```

## Environment configuration

Copy `.env.example` to `.env.local` and add only public Supabase credentials:

```text
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```

Never add a Supabase service-role key or database password to frontend environment variables.

## Supabase setup

1. Create a Supabase project.
2. Install the Supabase CLI and authenticate.
3. Link this repository to the project:

   ```bash
   npx supabase link --project-ref <project-ref>
   npx supabase db push
   npx supabase gen types typescript --project-id <project-ref> --schema public > src/types/database.types.ts
   ```

4. Add the public URL and anon/publishable key to `.env.local`.
5. Restart Vite.

Database migrations are under `supabase/migrations/`. The private `business-documents` storage bucket is included in migration `202612260002_private_storage.sql`.

For exact dashboard and migration steps, see [SUPABASE_SETUP.md](SUPABASE_SETUP.md).

## Authentication

Authentication screens are located under `src/app/routes/auth/`. The service implementation in `src/services/auth.ts` uses Supabase Auth when configured and reports a setup error otherwise. Session restoration and protected application routes are prepared through `AuthProvider` and `ProtectedRoute`.

## Demo data

Dashboard values in `src/data/demoData.ts` are sample data. They must not be presented as live customer or financial data.

## Known limitations

- Supabase credentials are not supplied by this repository.
- Database migrations have not been applied to an external project by this environment.
- RLS isolation should be validated with separate test users and organizations.
- Supabase-generated database types require a real linked project.
