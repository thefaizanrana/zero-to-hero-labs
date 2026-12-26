# Database schema

Prepared migrations cover profiles, organizations, memberships, settings, documents, extractions, categories, transactions, audit logs, private storage, AI conversations, AI action requests and usage.

Financial money uses PostgreSQL `numeric(19,4)`.

Live application of migrations remains blocked by Supabase CLI owner authentication and explicit migration approval.
