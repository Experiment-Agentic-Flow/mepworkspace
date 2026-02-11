---
name: Specs Section - Risk & Rollout
description: Template for Specs Risk Assessment and Rollout sections (9-10)
---

# 9. Risk Assessment

**Technical Risks**:

- {Risk 1}: {description, likelihood, impact, mitigation}

**Dependency Risks**:

- {Third-party library limitations or breaking changes}

**Performance Risks**:

- {Large data sets, complex calculations, mitigation strategies}

**Security Risks**:

- {XSS, CSRF, authentication bypass, mitigation strategies}

> **Note**: Detailed security analysis is required in Section 5 (Security Analysis). This section covers implementation-phase risks.

## 10. Rollout & Migration

- **Feature Flags**: If applicable, use `shared-feature-flags-api`
- **Breaking Changes**: If applicable, describe migration path
- **Documentation Updates**: User-facing and developer docs

## 11. Appendix

- **Related Tickets**: {Jira keys}
- **Reference Implementations**: {File paths to similar features}
- **API Endpoints**: {List endpoints with methods}
- **Design Assets**: {Links if available}
