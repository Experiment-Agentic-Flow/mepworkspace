---
applyTo: '**/*.ts, **/*.html'
---

> Security guidelines for the MEP Workspace Angular monorepo

For comprehensive security patterns load the skill: `.github/skills/security-practices/SKILL.md`

## Quick Reference — Security Alert Patterns

| Pattern                                          | Issue                                        | Severity |
| ------------------------------------------------ | -------------------------------------------- | -------- |
| Hardcoded access tokens (`accessToken: "..."`)   | Hardcoded credential                         | Critical |
| Hardcoded passwords (`password: "..."`)          | Hardcoded credential                         | Critical |
| Security bypass methods (`bypassSecurityTrust*`) | Security bypass — ensure proper sanitization | Critical |
| Direct innerHTML assignments                     | Potential XSS vulnerability                  | High     |
| String literals that might contain secrets       | Possible hardcoded secret                    | Warning  |
| Unmanaged subscriptions (`.subscribe()`)         | Memory leak risk                             | Medium   |

## Core Rules (Always Apply)

- **Never** hardcode tokens, passwords, or API keys in source code
- **Always** use `takeUntilDestroyed()` or explicit unsubscribe for RxJS subscriptions
- **Always** use Angular template binding `{{ }}` (auto-escapes) over `[innerHTML]`
- **Always** implement route guards (`CanActivate`, `CanMatch`) for protected routes
- **Always** use `HttpClientXsrfModule` for CSRF protection on state-changing requests
- **Avoid** `bypassSecurityTrust*` — if required, document the reason in code comments
