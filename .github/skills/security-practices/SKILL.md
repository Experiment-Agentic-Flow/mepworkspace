---
name: security-practices
description: Security patterns for Angular applications including XSS prevention, CSRF protection, token handling, authentication guards, and secure coding practices. Use when implementing auth, handling user input, managing sensitive data, or reviewing security-critical code.
---

# Security Patterns & Best Practices

Comprehensive security guidance for the MEP workspace Angular monorepo.

## Token Handling

### ✅ Secure Token Patterns

**Store tokens in secure, HttpOnly cookies** (set by server during login):

```typescript
// HttpOnly cookies are automatically managed by browser
// No need to manually handle; browser sends with every request
```

**For SPA tokens (if must be in memory)**:

```typescript
// ❌ DON'T store in localStorage
localStorage.setItem('token', token); // Vulnerable to XSS

// ✅ DO use memory + refresh token rotation
private token: string; // In memory only

// Implement refresh token flow
refreshAccessToken(): Observable<AuthResponse> {
  return this.http.post('/auth/refresh', {}, {
    withCredentials: true // Sends refresh token cookie
  });
}
```

### ✅ Token Refresh Mechanism

```typescript
@Injectable({ providedIn: 'root' })
export class AuthInterceptor implements HttpInterceptor {
  constructor(private auth: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Add current token to headers
    if (this.auth.hasToken()) {
      req = req.clone({
        setHeaders: {
          Authorization: `Bearer ${this.auth.getToken()}`,
        },
      });
    }

    return next.handle(req).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 401) {
          // Token expired; attempt refresh
          return this.auth.refreshToken().pipe(
            switchMap(() => {
              // Retry original request with new token
              req = req.clone({
                setHeaders: {
                  Authorization: `Bearer ${this.auth.getToken()}`,
                },
              });
              return next.handle(req);
            }),
            catchError(() => {
              // Refresh failed; redirect to login
              this.auth.logout();
              return throwError(() => err);
            })
          );
        }
        return throwError(() => err);
      })
    );
  }
}
```

## XSS Prevention (Cross-Site Scripting)

### ✅ Use Angular's Built-In Sanitization

Angular **automatically escapes content** in templates via property binding:

```typescript
// ✅ SAFE - Angular escapes automatically
<p>{{ userInput }}</p>
<p [textContent]="userInput"></p>

// ❌ UNSAFE - Bypasses sanitization
<p [innerHTML]="userInput"></p>

// If you MUST use innerHTML (rare), sanitize first
<p [innerHTML]="sanitizer.sanitize(SecurityContext.HTML, userInput)"></p>
```

### ✅ DomSanitizer for Dynamic HTML

```typescript
import { DomSanitizer, SecurityContext } from '@angular/platform-browser';

@Component({...})
export class SafeHtmlComponent {
  constructor(private sanitizer: DomSanitizer) {}

  displayHTML(unsafeSrc: string) {
    // Sanitize before binding
    return this.sanitizer.sanitize(SecurityContext.HTML, unsafeSrc);
  }
}
```

### ❌ Never Use bypassSecurityTrust\* Without Proper Validation

```typescript
// ❌ DANGEROUS - completely disables sanitization
[innerHTML] = 'sanitizer.bypassSecurityTrustHtml(userContent)';

// ✅ ONLY IF you own the content or have strict validation
// Must document in code with explicit comment:
// This is safe because: [explain validation/source]
```

**If you must use `bypassSecurityTrust*`**:

1. Document the reason in a code comment
2. Include it in PR description with security flag
3. Add unit test verifying the safe source

### ✅ Attribute Binding Best Practices

```typescript
// ✅ Safe - Angular escapes in attributes
<a [title]="userVideo.title"></a>
<img [alt]="userImage.name" />

// ❌ UNSAFE - Interpolation in URLs
<a href="{{profileUrl}}">Profile</a>

// ✅ SAFE - Property binding for URLs
<a [href]="safeUrl"></a>

// ✅ BEST - Use routerLink
<a [routerLink]="['/profile', userId]">Profile</a>
```

### ✅ Encode Dynamic URL Path Segments

Always encode dynamic segments built from user/API-controlled values before use in a request path:

```typescript
const safe = encodeURIComponent(userInput);
this.http.get(`/api/items/${safe}`);
```

### ❌ Never Disable Sanitization via `SANITIZATION_BYPASS`

Never override Angular's `SANITIZATION_BYPASS` DI token to globally disable `DomSanitizer` — this defeats sanitization workspace-wide, not just for one binding. Use scoped `bypassSecurityTrust*` calls (documented per the rule above) if a specific case is unavoidable.

### ✅ Always Use Angular's `HttpClient`, Never Raw `fetch`/`XMLHttpRequest`

```typescript
// ✅ SAFE - HttpClient auto-attaches XSRF headers via HttpClientXsrfModule
this.http.post('/api/estimates', data);

// ❌ UNSAFE - fetch/XMLHttpRequest bypass Angular's XSRF header injection
fetch('/api/estimates', { method: 'POST', body: JSON.stringify(data) });
```

## Content Security Policy

Angular apps should be served with a CSP header that disallows `unsafe-inline` for scripts. Use nonces with Angular Universal or set `script-src 'nonce-{random}'` — never fall back to `unsafe-inline` to work around a blocked inline script.

## CSRF Protection (Cross-Site Request Forgery)

### ✅ Enable HttpClientXsrfModule

Angular provides built-in CSRF protection:

```typescript
// in app.config.ts or root module
import { HttpClientXsrfModule } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    HttpClientXsrfModule.withOptions({
      cookieName: 'X-CSRF-TOKEN', // Server cookie name
      headerName: 'X-CSRF-TOKEN', // Header name sent with requests
    }),
  ],
};
```

**Server must**:

1. Set CSRF token in secure, HttpOnly cookie on login
2. Validate token in request header for state-changing operations (POST, PUT, DELETE)

### ✅ POST/PUT/DELETE Always Include Token

```typescript
// ✅ Automatic - HttpClientXsrfModule handles this
this.http.post('/api/estimates', data); // Token included automatically

// ✅ Explicit (if needed)
this.http.post('/api/estimates', data, {
  headers: { 'X-CSRF-TOKEN': this.getToken() },
});

// ❌ UNSAFE - GET requests don't need CSRF (no state change)
// But never make state changes via GET
```

## Route Security (Authentication & Authorization)

### ✅ CanActivate Guard (Route Protection)

```typescript
import { Injectable } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  // Redirect to login, preserving intended destination
  router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  return false;
};

// In route config
const routes: Routes = [
  {
    path: 'estimates',
    component: EstimateListComponent,
    canActivate: [authGuard],
  },
];
```

### ✅ CanMatch Guard (Feature-Level Permission)

```typescript
export const adminGuard: CanMatchFn = () => {
  const auth = inject(AuthService);

  if (auth.hasRole('admin')) {
    return true;
  }

  return inject(Router).parseUrl('/forbidden');
};

// In route config
const routes: Routes = [
  {
    path: 'admin',
    canMatch: [adminGuard],
    loadChildren: () => import('./admin/admin.module').then((m) => m.AdminModule),
  },
];
```

### ✅ Validate Permissions in Guard & Component

```typescript
export class EstimateDetailComponent {
  constructor(private authService: AuthService) {}

  ngOnInit() {
    // Double-check permissions in component (guard can be bypassed in dev)
    if (!this.authService.canEdit(this.estimateId)) {
      // Redirect or show error
    }
  }
}
```

## Secure Coding by File Type

### TypeScript (.ts)

- ✅ **Use strict type safety**: Avoid `any` to prevent injection errors
- ✅ **Validate input early**: Check user/API input at entry points
- ✅ **Sanitize before rendering**: Use `DomSanitizer` for dynamic HTML
- ✅ **Hide sensitive logs**: Never log tokens, passwords, or API keys
- ❌ **Never hardcode secrets**: Use environment variables only

```typescript
// ✅ Good
private apiKey = inject(ENVIRONMENT).apiKey; // From env

// ❌ Bad
private apiKey = 'sk-abc123def456'; // Hardcoded

// ✅ Good - validate input
validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
```

### HTML Templates (.html)

- ✅ **Use Angular's template syntax**: `{{ expr }}`, `[prop]="expr"`, `(event)="handler()"`
- ✅ **Bind attributes safely**: `[attr.href]="safeUrl"` instead of interpolation
- ✅ **Escape content**: Never use direct HTML unless sanitized
- ❌ **Avoid dynamic templates**: Don't concatenate HTML strings

```html
<!-- ✅ Safe -->
<p>{{ user.name }}</p>
<a [href]="user.profileUrl">{{ user.name }}</a>

<!-- ❌ Unsafe - potential XSS -->
<p [innerHTML]="user.bio"></p>
<a href="{{url}}">Link</a>
```

### Services (.service.ts)

- ✅ **Implement error handling**: Catch and log errors securely
- ✅ **Use HttpInterceptors for auth**: Centralize token management
- ✅ **Apply retry logic**: Recompute requests only for safe operations (GET)
- ✅ **Validate API responses**: Check data structure before using

```typescript
@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  getEstimates(): Observable<Estimate[]> {
    return this.http.get<Estimate[]>('/api/estimates').pipe(
      // Only retry GET (idempotent)
      retry({ count: 3, delay: 1000 }),
      catchError((err) => {
        console.error('Failed to fetch estimates', err.status);
        return throwError(() => new Error('Failed to load data'));
      })
    );
  }
}
```

## Security Alert Patterns

The following patterns should be **flagged immediately** during code review and in automated scanning:

| Pattern                                | Issue                                 | Severity     | Remediation                                      |
| -------------------------------------- | ------------------------------------- | ------------ | ------------------------------------------------ |
| `accessToken: "..."` Hardcoded string  | Access token in source                | **Critical** | Move to environment variables; rotate token      |
| `password: "..."` String literal       | Password in source                    | **Critical** | Remove; use env var or vault                     |
| `[innerHTML]="userInput"`              | XSS vulnerability                     | **High**     | Use text binding or sanitize with `DomSanitizer` |
| `bypassSecurityTrust*` without comment | Security bypass                       | **Critical** | Document reason; validate source ownership       |
| Unmanaged `.subscribe()`               | Memory leak (also perf impact)        | **Medium**   | Use `takeUntilDestroyed()`                       |
| Secret in URL/query param              | Token/key exposure in browser history | **Critical** | Use POST body or secure cookie                   |
| No CSRF token in POST                  | CSRF vulnerability                    | **High**     | Enable `HttpClientXsrfModule`                    |
| Missing route guards                   | Unauthorized access                   | **High**     | Add `canActivate` / `canMatch`                   |
| `Object.assign()` with user data       | Prototype pollution                   | **Medium**   | Use immutable patterns or sanitize keys          |

## Authentication & Authorization Checklist

- [ ] Use `HttpClientXsrfModule` for all state-changing requests
- [ ] Implement `CanActivate` guards for protected routes
- [ ] Validate user roles/permissions in components (double-check)
- [ ] Use secure, HttpOnly cookies for tokens (when possible)
- [ ] Implement token refresh mechanism for long sessions
- [ ] Log security events (login, permission denied) for audit
- [ ] Never log sensitive data (tokens, passwords, API keys)
- [ ] Validate all user input at entry point
- [ ] Sanitize dynamic HTML with `DomSanitizer`
- [ ] Use `ChangeDetectionStrategy.OnPush` to prevent unintended signal binding
- [ ] Test auth guards with unit tests (verify redirect on denied access)

## Data Access & Exposure

- ✅ **Server-side validation**: Always validate on backend, never trust client
- ✅ **Least privilege**: Only load/expose data user is authorized to see
- ✅ **Audit sensitive operations**: Log access to PPI, financial data, etc.
- ❌ **Don't trust `createdAt` timestamps**: Server should set these, not client

```typescript
// ✅ Good - server controls what user sees
this.http.get('/api/estimates/my'); // Returns only user's estimates

// ❌ Bad - client-side filtering (user can brute-force IDs)
this.http.get('/api/estimates'); // Returns all; filter in UI
```

## OWASP Top 10 — Angular Relevance

| Risk                                 | Angular Mitigation                                                                                          |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| A01 Broken Access Control            | Route guards (`canActivate`/`canMatch`) + server-side authorization (never rely on client only)             |
| A02 Cryptographic Failures           | No secrets in bundle or `environment.ts`; HTTPS enforced at server                                          |
| A03 Injection                        | Angular template auto-escaping; `DomSanitizer` for HTML; `encodeURIComponent` for URL params                |
| A04 Insecure Design                  | Threat modelling at design time; avoid client-side enforcement of business rules that must live server-side |
| A05 Security Misconfiguration        | CSP headers; no `unsafe-inline`; `HttpOnly` cookies                                                         |
| A06 Vulnerable & Outdated Components | `npm audit` in CI; pin transitive deps; avoid unpatched Angular or third-party packages                     |
| A07 Authentication Failures          | `HttpOnly` cookies or in-memory tokens; interceptor attaches auth; refresh token rotation                   |
| A08 Software/Data Integrity          | `integrity` attribute on script tags (SRI); dependency audits                                               |
| A09 Logging Failures                 | Never log auth tokens, PII, or session IDs in console or analytics                                          |

## Related References

- `.github/instructions/security.instructions.md` – Detailed security reference
- `.github/copilot-instructions.md` – Monorepo structure and conventions
- OWASP Top 10: https://owasp.org/www-project-top-ten/
