---
applyTo: "**/*.ts, **/*.html"
---

> Security and coding guidelines for the MEP Workspace Angular monorepo.
> For comprehensive security patterns, load: `.github/skills/security-practices/SKILL.md`

## Core Security Rules (Always Apply)
- **Never** hardcode tokens, passwords, or API keys in source code (Critical).
- **Always** use `takeUntilDestroyed()` or explicit unsubscribe for RxJS subscriptions to prevent memory leaks (Medium).
- **Always** use Angular template binding `{{ }}` (auto-escapes) over `[innerHTML]` to prevent XSS vulnerabilities (High).
- **Always** implement route guards (`CanActivate`, `CanMatch`) for protected routes.
- **Always** use `HttpClientXsrfModule` for CSRF protection on state-changing requests.
- **Avoid** `bypassSecurityTrust*`. If required, ensure proper sanitization and document the reason in code comments (Critical).
