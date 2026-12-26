# Supabase setup

## 1. Configure environment variables

Create `.env.local` in the project root:

```text
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable-or-legacy-anon-key>
```

Never put a service-role key, secret key, database password, or private provider credential in a `VITE_` variable or frontend file.

## 2. Apply migrations

Before applying migrations, link the project in a trusted development environment:

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push
```

Review both SQL migrations before applying them. Do not run destructive database changes against production.

When authenticated, prepare a read-only dry-run with:

```bash
npx supabase link --project-ref odkpxgqxhjsfwbzjctax
npx supabase db diff --linked --schema public
```

Do not run `npx supabase db push` until the migration diff and RLS/storage policies have been reviewed and the owner explicitly approves application.

## 3. Authentication

In Supabase Authentication settings:

- Enable Email authentication.
- Configure Site URL.
- Add `http://127.0.0.1:5173/**` and `http://localhost:5173/**` to redirect URLs for local development.
- Configure SMTP if production email delivery is required.
- Configure password recovery redirect URL to `/reset-password`.
- Configure email verification redirect URL to `/verify-email`.

## 4. Storage

Migration `202612260002_private_storage.sql` creates the private `business-documents` bucket and membership-based storage policies. Verify in the Supabase dashboard that the bucket is not public and that signed URLs expire.

## 5. Security verification

After migrations:

- Create separate owner, admin, member, and viewer test users.
- Create two organizations.
- Verify cross-tenant document and transaction reads return no rows.
- Verify viewers cannot update records.
- Verify members cannot approve transactions.
- Verify only owner/admin roles can manage memberships.
- Inspect audit logs and ensure no password or token values are stored.

## 6. Compromised credentials

Previously shared secret/service-role keys must be rotated in the Supabase dashboard. This application does not use or store those values. Dashboard credential rotation is an owner action and must be completed manually.
