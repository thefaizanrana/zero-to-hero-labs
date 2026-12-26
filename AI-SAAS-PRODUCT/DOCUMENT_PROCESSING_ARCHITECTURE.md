# Document processing architecture

1. Receive and validate file
2. Detect file signature and hash
3. Store privately
4. Record document metadata
5. Extract text through an OCR provider
6. Classify the document
7. Extract structured fields through an AI provider
8. Normalize decimal values and dates
9. Run deterministic reconciliation
10. Detect duplicate risk signals
11. Require human review
12. Approve or reject explicitly
13. Atomically create an approved transaction

Provider adapters are independent from UI components. AI output is untrusted until Zod validation and deterministic checks complete.
