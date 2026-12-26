# Document security

- Private `business-documents` storage bucket
- Organization-prefixed storage paths
- Signed download URLs with short expiry
- PDF, PNG, JPEG upload validation
- SHA-256 duplicate hashing
- RLS for organization-owned document tables
- Owner/admin document approval
- Atomic approval and transaction creation migration function
- Audit log entry for approved documents
- No raw document content in ordinary browser logs
- No service-role or provider secrets in frontend code

Live storage and database authorization require migration application and Supabase verification.
