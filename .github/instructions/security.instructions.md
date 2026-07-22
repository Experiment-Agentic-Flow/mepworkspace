---
applyTo: '**/*.ts, **/*.html'
---

> Security and coding guidelines for the MEP Workspace Angular monorepo.
> For comprehensive security patterns, load: `.github/skills/security-practices/SKILL.md`

## Core Security Rules (Always Apply)

- **Never** hardcode tokens, passwords, or API keys in source code (Critical).
- **Never** store secrets or JWTs in `environment.ts` (Critical) — non-negotiable; XSS can exfiltrate `environment.ts`, and `environment.ts` is bundled into client-side JS.
- **Always** use `takeUntilDestroyed()` or explicit unsubscribe for RxJS subscriptions to prevent memory leaks (Medium).
- **Always** use Angular template binding `{{ }}` (auto-escapes) over `[innerHTML]` to prevent XSS vulnerabilities (High).
- **Always** implement route guards (`CanActivate`, `CanMatch`) for protected routes.
- **Always** use Angular's `HttpClient` (not raw `fetch`/`XMLHttpRequest`) with `HttpClientXsrfModule` for CSRF protection on state-changing requests.
- **Always** encode dynamic URL path segments with `encodeURIComponent` before use in a request path.
- **Avoid** `bypassSecurityTrust*`. If required, ensure proper sanitization and document the reason in code comments (Critical).
- **Never** disable Angular's built-in sanitization via the `SANITIZATION_BYPASS` DI token (Critical).
