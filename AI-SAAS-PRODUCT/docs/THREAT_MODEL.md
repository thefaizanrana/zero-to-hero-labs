# Threat model

Primary threats include cross-organization record access, repeated approval, secret exposure, prompt injection, malicious uploads, duplicate transactions and privileged RLS mistakes.

Primary mitigations are membership checks, RLS, security-definer helper functions with safe search paths, private signed storage URLs, human approval, idempotency and untrusted retrieval sanitization.
