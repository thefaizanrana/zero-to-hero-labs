# Deployment guide

The owner must:

1. Authenticate the Supabase CLI.
2. Review every migration.
3. Explicitly approve migration application.
4. Link the project and back up the database.
5. Apply migrations.
6. Configure Edge Function secrets without placing secrets in the frontend.
7. Configure redirect URLs and storage.
8. Run live RLS and storage tests.
9. Deploy the frontend to an approved host.

No remote migration or deployment is performed automatically.
