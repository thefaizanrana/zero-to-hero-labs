# AI tools reference

Implemented tool interfaces:

- `get_financial_summary`
- `get_expense_breakdown`
- `compare_financial_periods`
- `search_documents`

Every tool input is typed and Zod-validated. Organization membership and role checks must remain server-side before exposing live tool execution.
