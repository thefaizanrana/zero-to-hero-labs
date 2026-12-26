# Development

```bash
npm install
npm run dev
npm run lint
npm test
npm run build
```

Frontend tests cover validation and role permission matrices. Database isolation, storage access, and real auth flows require a configured Supabase project with separate test identities.

No credentials are stored in the repository. Missing configuration is surfaced as an explicit setup state.
