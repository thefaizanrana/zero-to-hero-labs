# AI cost control

Safe operation requires:

- Context size limits
- Relevant record selection
- 30-second provider timeouts
- Retry limits
- Prompt and response length limits
- Provider usage tracking
- Caching safe deterministic summaries
- Per-user and per-organization rate limits

Simple questions should use deterministic tools without invoking an external model.
