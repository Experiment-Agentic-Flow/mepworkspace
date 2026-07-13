---
name: angular-review-output
description: Mandatory output template for Angular code review reports. All angular-reviewer outputs must follow this exact structure.
---

# Angular Review Output Template

**REQUIRED:** Use this EXACT template for ALL pull request reviews. DO NOT deviate from this structure, modify section headings, or create variations.

---

## Pull Request Review: [PR Title]

**Author:** [Name] | **Branch:** [source] → [target] | **Files Changed:** [N]

### Summary

[Brief overview of changes and scope - 2-3 sentences explaining what the PR does]

### Risk Assessment

| Category         | Rating                           | Critical Items |
| ---------------- | -------------------------------- | -------------- |
| Architecture     | [🟢/🟡/🟠/🔴]                    | [count]        |
| Security         | [🟢/🟡/🟠/🔴]                    | [count]        |
| Testing          | [🟢/🟡/🟠/🔴]                    | [count]        |
| Performance      | [🟢/🟡/🟠/🔴]                    | [count]        |
| **Overall Risk** | **[Low/Moderate/High/Critical]** | **Score: [X]** |

**Rating Legend:**

🟢 Green: No issues found
🟡 Yellow: Minor issues, suggestions only
🟠 Orange: Issues that should be addressed
🔴 Red: Critical issues that must be fixed

### Detailed Findings

#### 🔴 Critical Issues (Must Fix)

**[Category]**: [Issue description]

- **Location:** `File.cs:123`
- **Impact:** [Explanation of why this is critical]
- **Fix:** [Suggested code change or approach]

#### 🟠 High Priority (Should Fix)

**[Category]**: [Issue description]

- **Location:** `File.cs:123`
- **Impact:** [Explanation]
- **Recommendation:** [Suggested approach]

#### 🟡 Medium Priority (Consider Fixing)

**[Category]**: [Issue description]

- **Location:** `File.cs:123`
- **Impact:** [Explanation]
- **Suggestion:** [Optional improvement]

#### 🟢 Suggestions (Nice to Have)

**[Category]**: [Positive observation or minor suggestion]

- **Note:** [Explanation or acknowledgment of good practices]

### Architecture Check

- [ ] No `ui` library imports from `data-access` or `feature`
- [ ] No cross-domain `feature` → `feature` imports
- [ ] New Nx libraries have correct `tags` in `project.json`

### Security Check

- [ ] No `bypassSecurityTrust*` without justification comment
- [ ] No secrets in `environment.ts`
- [ ] Auth guard (`canActivate`/`canMatch`) present on new sensitive routes

### Metrics

- **Lines Added:** [N] | **Lines Removed:** [M]
- **Files Modified:** [X] | **New Files:** [Y] | **Deleted Files:** [Z]
- **Test Coverage:** [X% estimated or "Not measured"]
- **Violations:** [Total count by severity: Critical: X, High: Y, Medium: Z]

### Follow-up Checklist

- [ ] Fix all Critical findings before merge — merge is blocked until resolved
- [ ] Fix all High findings before merge (or create a tracking ticket if deferring)
- [ ] Medium findings logged in backlog
- [ ] Low findings are optional — address at author's discretion

### Additional Notes

[Any additional context, related tickets, or discussion points]
