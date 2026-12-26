# Database

The SQL migrations create multi-tenant organizations, memberships, documents, categories, transactions, document extractions, audit logs, settings, and private storage.

Money is stored as `numeric(19,4)`. Frontend code validates and forwards decimal strings; PostgreSQL performs exact storage.

Apply migrations with:

```bash
npx supabase db push
```

Generate database types after linking:

```bash
npx supabase gen types typescript --project-id <project-ref> --schema public > src/types/database.types.ts
```
