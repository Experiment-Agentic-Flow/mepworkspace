# Feature Flag Development Workflow

This document outlines the branching and feature flag strategy for UI prototyping and engineering implementation.

## 🎯 Goals

1. **Maximize UI Value** - Use Pablo's UI work directly in final implementation
2. **Avoid Long-Lived Branches** - Get work into `develop` quickly via feature flags
3. **Systematic Development** - Enable feature-by-feature implementation and deployment

---

## 🌳 Branch Structure

### Main Branch
- **Branch**: `develop`
- **Purpose**: Main trunk of the monorepo
- **All work branches from and merges back into `develop`**

---

## 🎨 Workflow: UI Prototyping (Pablo)

### 1. Create Feature Branch
```bash
# Branch naming: feature/TICKET-NUMBER or feature/TICKET-NUMBER-ui-prototype
git checkout develop
git pull origin develop
git checkout -b feature/FAB-6
```

### 2. Define Granular Feature Flags
Before starting UI work, identify the distinct UI features and create flags for each:

**Example for Epic FAB-6:**
```typescript
// libs/shared/feature-flags/model/src/lib/models/feature-flags.model.ts

export interface IFeatureToggle {
  // ... existing flags ...
  
  // FAB UI Feature Flags - Epic FAB-6: Enhanced Projects UI
  FAB_6_STATS_CARDS: boolean;        // Project metrics dashboard
  FAB_6_FILTERS_TOOLBAR: boolean;     // Filter toolbar with status, priority, sort, search
  FAB_6_VIEW_TOGGLE: boolean;         // Grid/List view mode toggle
  FAB_6_ADVANCED_MODAL: boolean;      // Advanced project creation modal
  FAB_6_ENHANCED_CARDS: boolean;      // Enhanced project cards with detailed info
}

export const initialFeatureData: FeatureToggleData = {
  // ... existing flags ...
  
  // FAB UI Feature Flags - Epic FAB-6 (all enabled by default for UI prototyping)
  FAB_6_STATS_CARDS: true,           // Enable during development
  FAB_6_FILTERS_TOOLBAR: true,       // Enable during development
  FAB_6_VIEW_TOGGLE: true,           // Enable during development
  FAB_6_ADVANCED_MODAL: true,        // Enable during development
  FAB_6_ENHANCED_CARDS: true         // Enable during development
};
```

### 3. Implement UI with Feature Flags

**Component TypeScript:**
```typescript
export class ProjectsComponent implements OnInit {
  
  // Feature Flags - Epic FAB-6
  private featureFlagsApi = inject(FeatureFlagsApi);
  
  /**
   * FAB-6 Feature Flags: Granular control for each UI enhancement
   * Engineering can implement and remove flags incrementally as features complete
   */
  showStatsCards = this.featureFlagsApi.getFlagStatus('FAB_6_STATS_CARDS');
  showFiltersToolbar = this.featureFlagsApi.getFlagStatus('FAB_6_FILTERS_TOOLBAR');
  showViewToggle = this.featureFlagsApi.getFlagStatus('FAB_6_VIEW_TOGGLE');
  showAdvancedModal = this.featureFlagsApi.getFlagStatus('FAB_6_ADVANCED_MODAL');
  showEnhancedCards = this.featureFlagsApi.getFlagStatus('FAB_6_ENHANCED_CARDS');
  
  // ... rest of component
}
```

**Component Template:**
```html
<!-- FAB_6_STATS_CARDS: Stats Cards Section -->
@if (showStatsCards() && !loading()) {
  <div class="stats-grid">
    <!-- ... stats card content ... -->
  </div>
}

<!-- FAB_6_FILTERS_TOOLBAR: Filter Toolbar -->
@if (showFiltersToolbar()) {
  <div class="filter-toolbar">
    <!-- FAB_6_VIEW_TOGGLE: View Toggle -->
    @if (showViewToggle()) {
      <div class="view-toggle-group">
        <!-- ... view toggle content ... -->
      </div>
    }
    <!-- ... rest of toolbar ... -->
  </div>
}

<!-- FAB_6_ENHANCED_CARDS: Enhanced project cards -->
@if (showEnhancedCards()) {
  <div class="project-card">
    <!-- Enhanced card with all features -->
  </div>
} @else {
  <!-- Simple fallback card -->
  <div class="project-card-simple">
    <h3>{{ project.name }}</h3>
    <p>{{ project.location }}</p>
  </div>
}
```

### 4. Commit Strategy

**Separate commits for different concerns:**

```bash
# Commit 1: Backend/Data layer (always active, no flags)
git add libs/fabui/learning/data-access/
git add libs/fabui/learning/feature/src/lib/components/shared/modal/
git commit -m "feat(fabui): add projects data layer with NgRx state management

- Add Project model and status/priority enums
- Implement NgRx actions, effects, reducers, selectors
- Add DataAccessFacade following Mike Warden's pattern
- Add mock project data service
- Add shared modal component

This data layer is always active (not feature-flagged) and provides
the foundation for the enhanced Projects UI."

# Commit 2: Feature flags definition
git add libs/shared/feature-flags/model/
git commit -m "feat(feature-flags): add granular feature flags for FAB-6 enhanced projects UI

- FAB_6_STATS_CARDS: Project metrics dashboard
- FAB_6_FILTERS_TOOLBAR: Filter toolbar with status, priority, sort, search
- FAB_6_VIEW_TOGGLE: Grid/List view mode toggle
- FAB_6_ADVANCED_MODAL: Advanced project creation modal
- FAB_6_ENHANCED_CARDS: Enhanced project cards with detailed info

All flags default to true for UI development. Engineering will
disable and remove flags incrementally as features are implemented."

# Commit 3: UI implementation with feature flags
git add libs/fabui/learning/feature/src/lib/components/projects/
git commit -m "feat(fabui): add enhanced projects UI with granular feature flags

- Implement stats cards showing project metrics (FAB_6_STATS_CARDS)
- Add filter toolbar with status/priority/sort (FAB_6_FILTERS_TOOLBAR)
- Add grid/list view toggle (FAB_6_VIEW_TOGGLE)
- Implement advanced project creation modal (FAB_6_ADVANCED_MODAL)
- Add enhanced project cards with detailed info (FAB_6_ENHANCED_CARDS)
- Maintain simple fallback UI when flags are disabled
- Follow established patterns: sticky header, mobile responsive
- Use Modus 2.0 components throughout

All new UI is wrapped in feature flags for systematic development."
```

### 5. Verify Build and Test
```bash
# Verify no compilation errors
npx nx build fabui

# Test with dev server
npx nx serve fabui

# Test flag toggling in browser console
localStorage.setItem('FAB_6_STATS_CARDS', 'false');
location.reload();
```

### 6. Create Pull Request
```bash
git push origin feature/FAB-6

# Create PR in BitBucket
# Title: "feat(fabui): Enhanced Projects UI (FAB-6) with granular feature flags"
# Description: Include list of flags and what each controls
```

### 7. Keep Branch Up-to-Date
```bash
# Regularly merge develop into feature branch
git checkout feature/FAB-6
git pull origin develop
git merge develop
# Resolve conflicts if any
git push origin feature/FAB-6
```

---

## 💻 Workflow: Engineering Implementation

### 1. Create Task Branch
```bash
# Branch naming: task/TICKET-NUMBER-short-description
git checkout develop
git pull origin develop
git checkout -b task/FAB-6-implement-stats-cards
```

### 2. Implement Feature Functionality
- Make the UI feature fully functional
- Connect to real APIs/services
- Add proper error handling
- Write tests
- **Keep the feature flag wrapping in place**

### 3. Remove Feature Flag (When Complete)
Only remove the flag when the feature is:
- ✅ Fully implemented
- ✅ Tested
- ✅ Code reviewed
- ✅ Approved by PM

```typescript
// Before (with flag):
@if (showStatsCards() && !loading()) {
  <div class="stats-grid">
    <!-- ... stats card content ... -->
  </div>
}

// After (flag removed, always shown):
@if (!loading()) {
  <div class="stats-grid">
    <!-- ... stats card content ... -->
  </div>
}
```

**Also remove from component:**
```typescript
// Remove the flag signal
// showStatsCards = this.featureFlagsApi.getFlagStatus('FAB_6_STATS_CARDS');
```

**And from feature flags model:**
```typescript
// Remove from IFeatureToggle interface and initialFeatureData
```

### 4. Commit and Merge
```bash
git add .
git commit -m "feat(fabui): implement functional stats cards (FAB-6)

- Connect stats to real project data
- Add loading states and error handling
- Add unit tests
- Remove FAB_6_STATS_CARDS feature flag (complete)

This feature is now production-ready and always enabled."

git push origin task/FAB-6-implement-stats-cards
# Create PR to develop
```

### 5. Small, Frequent Merges
- Aim to complete and merge individual features within 1-2 days
- Don't wait for entire epic to be complete
- Each task branch implements ONE feature and removes ONE flag

---

## ⚠️ Exception: High-Conflict Changes

**Scenario:** UI branch has major conflicts with other active development.

**Solution:**
1. **Don't merge UI branch into develop immediately**
2. **Keep UI branch up-to-date by regularly merging develop into it:**
   ```bash
   git checkout feature/FAB-6
   git pull origin develop
   git merge develop
   # Resolve conflicts
   git push origin feature/FAB-6
   ```
3. **Coordinate with engineering to merge when conflicts are resolved**

---

## 🔍 Testing Feature Flags Locally

### Enable/Disable Flags via Browser Console

```javascript
// Disable a specific flag
localStorage.setItem('FAB_6_STATS_CARDS', 'false');
location.reload();

// Enable a flag
localStorage.setItem('FAB_6_STATS_CARDS', 'true');
location.reload();

// Clear all overrides
localStorage.removeItem('FAB_6_STATS_CARDS');
localStorage.removeItem('FAB_6_FILTERS_TOOLBAR');
localStorage.removeItem('FAB_6_VIEW_TOGGLE');
localStorage.removeItem('FAB_6_ADVANCED_MODAL');
localStorage.removeItem('FAB_6_ENHANCED_CARDS');
location.reload();
```

### Test Fallback UI
Always verify that disabling flags shows appropriate fallback UI:
```javascript
// Disable all FAB-6 flags to see fallback
['FAB_6_STATS_CARDS', 'FAB_6_FILTERS_TOOLBAR', 'FAB_6_VIEW_TOGGLE', 
 'FAB_6_ADVANCED_MODAL', 'FAB_6_ENHANCED_CARDS'].forEach(flag => {
  localStorage.setItem(flag, 'false');
});
location.reload();
```

---

## 📋 Commit Message Convention

### Format
```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types
- `feat` - New feature
- `fix` - Bug fix
- `refactor` - Code refactoring
- `docs` - Documentation changes
- `test` - Test changes
- `chore` - Build/config changes

### Scopes
- `fabui` - FAB UI application
- `feature-flags` - Feature flag system
- `data-access` - Data access layer

### Examples

**Good commit messages:**
```
feat(fabui): add enhanced projects UI with granular feature flags

- Implement stats cards showing project metrics (FAB_6_STATS_CARDS)
- Add filter toolbar with status/priority/sort (FAB_6_FILTERS_TOOLBAR)
- Add grid/list view toggle (FAB_6_VIEW_TOGGLE)
- Implement advanced project creation modal (FAB_6_ADVANCED_MODAL)
- Add enhanced project cards with detailed info (FAB_6_ENHANCED_CARDS)

All new UI is wrapped in feature flags for systematic development.
```

```
feat(fabui): implement functional stats cards (FAB-6)

- Connect stats to real project data from NgRx store
- Add loading states and error handling
- Add unit tests for calculations
- Remove FAB_6_STATS_CARDS feature flag (complete)

This feature is now production-ready and always enabled.
```

---

## 🛠️ Troubleshooting

### Dev Server Issues

**Clear browser cache:**
```bash
# Hard refresh
# Mac: Cmd + Shift + R
# Windows: Ctrl + Shift + R
```

**Restart dev server:**
```bash
# Kill existing server
pkill -f "nx serve fabui"

# Start fresh
npx nx serve fabui
```

### Build Errors

**Check for syntax errors:**
```bash
# Run build to see compilation errors
npx nx build fabui

# Check linter
npx nx lint fabui
```

**Common issues:**
- Mismatched HTML tags (`@if` without closing `}`)
- Missing imports in component
- Feature flag not defined in model

### JIT Compilation Errors

If you see `ProjectsComponent2` or similar duplicate class errors:
1. Restart dev server completely
2. Clear browser cache (or use incognito)
3. Hard refresh

---

## 📚 Best Practices

1. **Default flags to `true` for UI development** - Makes prototyping faster
2. **One flag per distinct UI feature** - Enables granular control
3. **Always provide fallback UI** - App should work with all flags disabled
4. **Document what each flag controls** - Use comments in code
5. **Remove flags incrementally** - One feature at a time as they complete
6. **Keep branches up-to-date** - Merge develop frequently
7. **Small, focused commits** - Easier to review and revert if needed
8. **Test flag toggling** - Verify both enabled and disabled states work

---

## 🤝 Communication

This is a new process for the team. Success requires:

- **Clear communication** about which flags are being worked on
- **Coordinate** when multiple people work on same epic
- **Update team** when flags are removed (features complete)
- **Document decisions** that affect the workflow
- **Be flexible** - adjust process as we learn what works

---

## 📝 Checklist Template

### For UI Prototyping PR:
- [ ] Feature flags defined in `feature-flags.model.ts`
- [ ] All flags default to `true` for development
- [ ] Each flag has descriptive comment
- [ ] UI wrapped in appropriate `@if` blocks
- [ ] Fallback UI provided for when flags are disabled
- [ ] No compilation errors (`npx nx build fabui`)
- [ ] Tested with dev server
- [ ] Tested flag toggling in browser
- [ ] Mobile responsive (if applicable)
- [ ] Follows established patterns
- [ ] PR description lists all flags and what they control

### For Engineering Implementation PR:
- [ ] Feature fully functional
- [ ] Connected to real APIs/services
- [ ] Error handling implemented
- [ ] Unit tests added
- [ ] Integration tests if needed
- [ ] Code reviewed
- [ ] PM approved
- [ ] Feature flag removed from code
- [ ] Flag removed from model
- [ ] No compilation errors
- [ ] Tested in dev environment
- [ ] Documentation updated if needed




