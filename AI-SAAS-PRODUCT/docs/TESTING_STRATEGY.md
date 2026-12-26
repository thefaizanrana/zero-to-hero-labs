# Testing strategy

Vitest is used for:

- Zod and financial validation
- Permission matrices
- Document extraction and duplicate logic
- AI context and provider behavior
- Migration security invariants

Real RLS and end-to-end tests require a linked Supabase project with separate test users and organizations.
