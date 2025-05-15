# GitHub Copilot Security Configuration

> Security guidelines and patterns for the MEP Workspace Angular monorepo (v1)

## Security Patterns

### Token Handling
- Never hardcode access tokens in source code
- Use token refresh mechanisms for authentication
- Store sensitive configuration in environment variables or secure storage

### Data Access Security
- Validate user permissions before accessing data
- Implement proper error handling for unauthorized access
- Use NgRx effects for API interactions with proper error handling

### XSS Prevention
- Use Angular's built-in DOM sanitizer (DomSanitizer) when displaying user-generated content
- Avoid using bypassSecurityTrustHtml and other bypass methods without proper sanitization
- Never directly insert user input into templates with [innerHTML] without sanitization
- Use Angular template binding syntax {{}} which automatically escapes content

### CSRF Protection
- Use HttpClientXsrfModule to enable built-in CSRF protection
- Configure custom CSRF token header names in app.module if needed
- Verify CSRF tokens are correctly set for all state-changing operations

### Route Security
- Implement CanActivate guards for routes requiring authentication
- Use CanMatch guards for features requiring specific permissions
- Check user roles and permissions in route guards before allowing access
- Redirect unauthorized users to appropriate error or login pages

## Security Alert Patterns

The following patterns should be flagged during code reviews and automated scanning:

| Pattern Description | Security Issue | Severity |
|---------------------|---------------|----------|
| String literals that might contain secrets | Possible hardcoded string that might contain a secret | Warning |
| Hardcoded access tokens (`accessToken: "..."`) | Hardcoded access token detected | Critical |
| Hardcoded passwords (`password: "..."`) | Hardcoded password detected | Critical |
| Security bypass methods (`bypassSecurityTrust*`) | Security bypass method detected - ensure proper sanitization is applied | Critical |
| Direct innerHTML assignments | Potential XSS vulnerability with innerHTML assignment | High |
| Unmanaged subscriptions (`.subscribe()`) | Subscription without proper unsubscribe - potential memory leak | Medium |

## Secure Coding Practices by File Type

### TypeScript Files (*.ts)
- Use type safety for all variables and parameters
- Avoid 'any' type unless absolutely necessary
- Sanitize user input to prevent XSS attacks

### HTML Templates (*.html)
- Use Angular's built-in sanitization for dynamic content
- Implement proper attribute binding [attr.href] instead of interpolation for URLs

### Services (*.service.ts)
- Implement proper error handling for HTTP requests
- Use HttpInterceptors for authentication token management
- Apply retry logic for transient failures

## Authentication and Authorization

- Use Angular guards for route protection
- Implement proper role-based access control
- Validate user permissions on the server-side
- Use secure HTTP-only cookies for sensitive data
