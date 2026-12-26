# Security

- Supabase Auth provides user identity.
- RLS is enabled on organization-owned tables.
- Membership status must be active for private organization access.
- Helper functions are `SECURITY DEFINER` with an empty search path and fixed public table references.
- Viewers cannot modify financial records.
- Only owners and admins approve transactions and extracted data.
- Membership grants cannot assign the owner role directly.
- The frontend uses only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- Never put service-role keys or database credentials in frontend code.

Private storage paths begin with the organization UUID. Storage policies authorize access through the membership helpers. Signed URLs should be short-lived and created only for authorized users.

Security claims here describe implemented controls, not an enterprise certification.
