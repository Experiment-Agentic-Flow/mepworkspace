# Corsa Feature Flags Guide (FAB UI)

## 📋 Overview

This guide explains how Corsa (FAB UI) feature flags work and why they should be committed as `false` by default.

## 🎯 Core Principle

**All Corsa feature flags MUST be committed as `false` in the codebase.**

Runtime values are controlled by **Statsig** (the feature flag service), NOT by the source code defaults.

## 📍 Feature Flags Location

**File:** `libs/shared/feature-flags/model/src/lib/models/feature-flags.model.ts`

**Lines:** 159-180 (Corsa flags section)

## ✅ Correct Pattern (Current State)

```typescript
// Corsa (FAB UI) Feature Flags - Projects Area (controlled by Statsig at runtime)
Corsa_Projects_StatsCards: false,           // Stats cards - enable via Statsig
Corsa_Projects_FiltersToolbar: false,       // Filters - enable via Statsig
Corsa_Projects_ViewToggle: false,           // View toggle - enable via Statsig
Corsa_Projects_AdvancedModal: false,        // Advanced modal - enable via Statsig
Corsa_Projects_EnhancedCards: false,        // Enhanced cards - enable via Statsig

// ... (all Corsa flags are false)
```

## ❌ Wrong Pattern (Don't Do This)

```typescript
// ❌ WRONG - Do not commit as true
Corsa_Projects_StatsCards: true,   // Don't do this!
Corsa_Projects_FiltersToolbar: true,
```

## 🔧 Why False by Default?

### 1. **Statsig Controls Runtime Values**

- The feature flag service (Statsig) determines which features are enabled
- Source code defaults are just fallbacks when Statsig is unavailable
- Committing `true` bypasses Statsig control

### 2. **Production Safety**

- Prevents accidental feature enablement in production
- New features start disabled by default (safe state)
- Must be explicitly enabled via Statsig dashboard

### 3. **Clear Separation of Concerns**

- **Source Code:** Defines available flags (always `false`)
- **Statsig:** Controls actual runtime behavior (who sees what, when)

### 4. **Testing & Rollout Control**

- Enable features for specific users/groups via Statsig
- Gradual rollout percentages (5% → 25% → 100%)
- A/B testing capabilities
- Instant rollback without code deploy

## 💻 Local Development

### How to Enable Flags Locally

You **don't need to change the code** to test features locally. Use Statsig instead:

#### Option 1: Statsig Dashboard (Recommended)

1. Log into Statsig dashboard
2. Find the Corsa flag you want to test
3. Enable it for your user account or development environment
4. Refresh your local app

#### Option 2: Browser DevTools (Temporary Override)

```javascript
// Open browser console
localStorage.setItem('Corsa_Projects_StatsCards', 'true');
location.reload();

// To clear override
localStorage.removeItem('Corsa_Projects_StatsCards');
location.reload();
```

**⚠️ Note:** Local overrides are for debugging only. Never commit code changes to enable flags.

## 📝 Commit Guidelines

### When Making Changes to Corsa Flags

#### ✅ Acceptable Commits:

- **Adding a new flag** (set to `false`)
- **Removing a flag** (after feature is complete and always-on)
- **Updating flag comments** (clarifying purpose)

#### ❌ Unacceptable Commits:

- **Changing flag value to `true`** (even temporarily)
- **Enabling flags for local testing** (use Statsig instead)

### Example Good Commit:

```
feat(feature-flags): add Corsa_Projects_BulkActions flag

Add new feature flag for bulk project actions feature.
Flag defaults to false - enable via Statsig for testing.

Flag Details:
- Name: Corsa_Projects_BulkActions
- Purpose: Enable bulk select, delete, archive actions
- Default: false (controlled by Statsig at runtime)
```

### Example Bad Commit:

```
chore: enable Corsa_Projects_StatsCards for testing

Changed Corsa_Projects_StatsCards to true to test locally.

❌ This commit will be rejected:
- Flags should stay false in code
- Use Statsig dashboard for testing
- Use localStorage override for temporary debugging
```

## 🛠️ Enforcement

### Manual Check Before Committing

```bash
# Check current state of Corsa flags
grep -A 2 "Corsa_" libs/shared/feature-flags/model/src/lib/models/feature-flags.model.ts | grep ": true"

# ✅ Should return nothing (all flags are false)
# ❌ If anything returns, those flags need to be set to false
```

### Code Review Checklist

Reviewers should verify:

- [ ] All Corsa flags remain `false` in `feature-flags.model.ts`
- [ ] No hardcoded overrides in component code
- [ ] Flag usage follows established patterns
- [ ] Comments accurately describe flag purpose

## 🚀 Feature Flag Lifecycle

### 1. **Feature Development**

- Add new flag to `feature-flags.model.ts` (set to `false`)
- Wrap feature code in flag check
- Commit code to repository

```typescript
// Component code
export class ProjectsComponent {
  showStatsCards = this.featureFlagsApi.getFlagStatus('Corsa_Projects_StatsCards');
}
```

```html
<!-- Template -->
@if (showStatsCards()) {
<div class="stats-cards">
  <!-- Feature UI -->
</div>
}
```

### 2. **Testing Phase**

- Enable flag via Statsig for QA environment
- Enable for specific test users
- Collect feedback and metrics

### 3. **Gradual Rollout**

- Enable for 5% of users
- Monitor metrics and errors
- Increase to 25%, 50%, 100%
- A/B test if needed

### 4. **Feature Complete**

- Once stable and always-on:
  - Remove flag check from code
  - Remove flag from `feature-flags.model.ts`
  - Remove flag from Statsig dashboard

```typescript
// Before (with flag)
@if (showStatsCards()) {
  <div class="stats-cards">...</div>
}

// After (flag removed, always shown)
<div class="stats-cards">...</div>
```

## 📚 Corsa Feature Flags Reference

### Projects Area Flags

| Flag Name                       | Purpose                      | Status |
| ------------------------------- | ---------------------------- | ------ |
| `Corsa_Projects_StatsCards`     | Project metrics dashboard    | Active |
| `Corsa_Projects_FiltersToolbar` | Status/priority/sort filters | Active |
| `Corsa_Projects_ViewToggle`     | Grid/list view toggle        | Active |
| `Corsa_Projects_AdvancedModal`  | Advanced project creation    | Active |
| `Corsa_Projects_EnhancedCards`  | Detailed project cards       | Active |

### Project Details Flags

| Flag Name                                | Purpose                | Status |
| ---------------------------------------- | ---------------------- | ------ |
| `Corsa_ProjectDetails_CorsaViews`        | Corsa Views tab        | Active |
| `Corsa_ProjectDetails_ModelsTab`         | Models file management | Active |
| `Corsa_ProjectDetails_FilesTab`          | Trimble Connect files  | Active |
| `Corsa_ProjectDetails_ViewToggle`        | Grid/list toggle       | Active |
| `Corsa_ProjectDetails_AdvancedFiltering` | Advanced filters       | Active |
| `Corsa_ProjectDetails_Sidebar`           | Details sidebar        | Active |

### Development/Test Flags

| Flag Name             | Purpose          | Status   |
| --------------------- | ---------------- | -------- |
| `Corsa_Dev_TestPage1` | Mike test page 1 | Dev Only |
| `Corsa_Dev_TestPage2` | Mike test page 2 | Dev Only |
| `Corsa_Dev_TestPage3` | Mike test page 3 | Dev Only |
| `Corsa_Dev_TestPage4` | Mike test page 4 | Dev Only |
| `Corsa_Dev_TestPage5` | Mike test page 5 | Dev Only |

## 🆘 Troubleshooting

### Q: Why are my features disabled locally?

**A:** Because flags are `false` by default. Enable them via:

1. Statsig dashboard (for your user account)
2. Browser localStorage override (temporary)

### Q: Can I commit a flag as `true` for local development?

**A:** **No.** Use Statsig or localStorage overrides instead. Committing flags as `true` defeats the purpose of the feature flag system.

### Q: How do I test a feature before it goes to production?

**A:** Enable the flag in Statsig for:

- Your user account only
- QA environment only
- Specific test users
- Percentage rollout (e.g., 5% of users)

### Q: What if Statsig is down?

**A:** The app falls back to the default values in the code (all `false`). Features will be disabled until Statsig is back online. This is the safe default behavior.

## 📞 Support

**Questions about Corsa feature flags?**

- **Code/Implementation:** See `.cursor/rules/feature-flag-workflow.mdc`
- **Architecture:** See `.github/instructions/feature-flags.instructions.md`
- **Team Lead:** Mike Warden

---

**Remember:** Corsa feature flags should **always** be `false` in the codebase. Runtime control happens via Statsig, not source code!

**Last Updated:** November 2025
