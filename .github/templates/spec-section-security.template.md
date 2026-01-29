---
name: Specs Section - Security Analysis
description: Template for Specs Security Analysis section (5. Security Analysis)
---

# 5. Security Analysis

> **CRITICAL**: This section is Required. Failure to identify threat vectors is a validation failure.

This section explicitly identifies potential security threats introduced by this feature and outlines mitigation strategies.

## 5.1 Threat Surface

**What new attack surfaces does this feature introduce?**

- New API endpoints exposed
- New data entry points (forms, inputs)
- New data storage (localStorage, IndexedDB, cookies)
- New third-party integrations
- New file upload/download capabilities
- New authentication/authorization points

## 5.2 Potential Threat Vectors

**REQUIRED**: Explicitly identify threats in each category:

### **Injection Risks**

- **XSS (Cross-Site Scripting)**:

  - User input fields that render HTML: {list specific inputs}
  - Dynamic content rendering: {identify components}
  - Mitigation: Use Angular's built-in sanitization, avoid `bypassSecurityTrust*`, use `[innerText]` instead of `[innerHTML]`

- **SQL/NoSQL Injection** (if applicable):

  - API endpoints accepting query parameters: {list endpoints}
  - Mitigation: Parameterized queries on backend, input validation

- **Command Injection** (if applicable):
  - File operations, system commands
  - Mitigation: Whitelist allowed operations, validate file paths

### **Data Exposure Risks**

- **Sensitive Data Handling**:

  - What sensitive data is handled: {PII, credentials, financial data, etc.}
  - Where it's stored: {memory only, localStorage, API}
  - Who can access it: {role-based access}
  - Mitigation: Encrypt at rest, use HTTPS, implement proper RBAC, minimize logging of sensitive data

- **Logging Risks**:
  - What data is logged: {ensure no PII/passwords in logs}
  - Mitigation: Sanitize logs, use redaction for sensitive fields

### **Authentication & Authorization Risks**

- **New Protected Routes**:

  - Routes requiring authentication: {list routes}
  - Required permissions/roles: {list roles}
  - Mitigation: Implement CanActivate/CanMatch guards, verify on backend

- **Token Handling**:

  - Where tokens are stored: {HttpOnly cookies preferred}
  - Token refresh mechanism: {describe}
  - Mitigation: Short-lived tokens, secure storage, CSRF protection

- **Authorization Bypass**:
  - Client-side permission checks: {list where}
  - Mitigation: Always verify permissions on backend, never trust client checks alone

### **Third-Party Dependencies**

- **New Libraries Introduced**:
  - Library name & version: {list}
  - Known vulnerabilities: {check npm audit}
  - Supply chain risks: {verify package integrity}
  - Mitigation: Pin versions, regular security updates, review license compatibility

### **Client-Side Risks**

- **Local Storage/Session Storage**:

  - What data is stored: {list}
  - Risk: Accessible via XSS
  - Mitigation: Store only non-sensitive data, use HttpOnly cookies for tokens

- **Cookies**:

  - Cookie attributes: {Secure, HttpOnly, SameSite}
  - Mitigation: Proper cookie configuration for CSRF protection

- **DOM Manipulation**:
  - Dynamic element creation: {identify locations}
  - Risk: Potential XSS via unsafe innerHTML
  - Mitigation: Use Renderer2, sanitize inputs, avoid direct DOM manipulation

### **CSRF (Cross-Site Request Forgery)**

- **State-Changing Operations**:
  - POST/PUT/DELETE endpoints: {list}
  - Mitigation: Use Angular's HttpClientXsrfModule, verify CSRF tokens on backend

## 5.3 Security Checklist Reference

Apply the following items from `.github/instructions/security.instructions.md`:

- [ ] Token handling: No hardcoded tokens, proper refresh mechanism
- [ ] Data access: Validate user permissions before data operations
- [ ] XSS prevention: Use Angular sanitizer, avoid bypass methods
- [ ] CSRF protection: HttpClientXsrfModule configured
- [ ] Route security: Guards implemented for protected routes
- [ ] Input validation: All user inputs validated and sanitized
- [ ] Error messages: Don't expose sensitive system information
- [ ] Subscription management: Use takeUntilDestroyed to prevent memory leaks

## 5.4 Security Testing Requirements

**Security-Specific Tests**:

- [ ] Attempt to access protected routes without authentication
- [ ] Attempt to perform actions without proper authorization
- [ ] Test input validation with malicious payloads (XSS, SQL injection attempts)
- [ ] Verify CSRF token validation on state-changing operations
- [ ] Test with different user roles to ensure proper RBAC
- [ ] Verify sensitive data is not logged or exposed in error messages

**Security Review Triggers**:

- Any use of `bypassSecurityTrust*` methods → Requires justification and approval
- Any new authentication/authorization logic → Security team review
- Any handling of PII or sensitive data → Privacy team review
- Any new API endpoints → Backend security review

## 5.5 Mitigation Summary

**Primary Defenses**:

1. {Top mitigation strategy for this feature}
2. {Second most important mitigation}
3. {Third mitigation}

**Monitoring & Alerts**:

- What security events should be logged: {authentication failures, authorization denials, suspicious inputs}
- Alert thresholds: {e.g., 5 failed auth attempts in 1 minute}
