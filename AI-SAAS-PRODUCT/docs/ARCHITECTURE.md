# Architecture

The application follows a modular frontend structure with a protected application shell and public authentication routes.

- `src/app/routes/`: route-level screens
- `src/app/providers/`: application providers
- `src/components/`: reusable UI
- `src/services/`: auth and data services
- `src/lib/`: validation and permission logic
- `src/types/`: shared domain types
- `src/data/`: explicitly labeled demo data
- `supabase/migrations/`: PostgreSQL and RLS migrations

UI components should depend on services, not direct table access. Database authorization remains in PostgreSQL RLS policies.
