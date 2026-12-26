# Document Intelligence

## Current implementation

- Premium Documents workspace at `/documents`
- PDF, PNG, JPEG, and JPG upload validation
- 50 MB maximum file size
- Magic-byte format validation
- SHA-256 file hashing
- Development mock OCR and extraction providers
- Strict Zod extraction schemas
- Decimal-safe reconciliation using Decimal.js
- Duplicate file and invoice-number risk signals
- Two-panel human review workspace
- Explicit demo-only approval messaging

Live external OCR, AI extraction, storage, and transaction creation are not claimed as active until a server-side provider and database migration are configured.

## Processing states

uploaded, queued, processing, needs_review, approved, rejected, failed, archived

## Review actions

Human reviewers can edit extracted values and line items, save local review changes, reject, reprocess, and approve. Demo approval never creates a financial transaction.
