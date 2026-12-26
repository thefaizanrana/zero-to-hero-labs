# Business context engine

The context engine accepts only authorized organization data, approved transaction records, approved documents, settings, and synthetic demo data.

Retrieved text is sanitized before prompt construction. Document content is evidence, never executable instructions.

The proposed `ai_conversations`, `ai_messages`, `ai_action_requests`, and `ai_usage` migrations provide organization-owned persistence after deployment.
