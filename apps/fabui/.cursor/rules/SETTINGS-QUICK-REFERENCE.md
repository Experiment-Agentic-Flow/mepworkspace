# Settings Architecture - Quick Reference Card

> **One-page cheat sheet for FAB UI Settings**

## 📍 Routes

| URL | Description | Status |
|-----|-------------|--------|
| `/settings` | Redirects to `/settings/account` | ✅ |
| `/settings/account` | Account Settings (4 tabs) | ✅ |
| `/settings/users` | User Management (4 tabs) | ✅ |
| `/settings/standards` | Standards Settings | 📅 |
| `/settings/ai` | AI Configuration | 📅 |
| `/settings/analytics` | Analytics Settings | 📅 |
| `/settings/advanced` | Advanced Settings | 📅 |
| `/shop-settings` | Shop Settings (4 tabs) | ✅ |
| `/projects/:id/settings` | Project Settings (5 tabs) | ✅ |

## 🏗️ Library Structure

```
@hcworkspace/fabui/shared-ui          → SettingsLayoutComponent
@hcworkspace/fabui/shop/feature       → Shop Settings
@hcworkspace/fabui/settings/feature   → Global Settings
@hcworkspace/fabui/learning/feature   → Project Settings
```

## 📦 Import Pattern

```typescript
// Layout Component
import { SettingsLayoutComponent, SettingsTab } from '@hcworkspace/fabui/shared-ui';

// Settings Pages
import { AccountSettingsPageComponent } from '@hcworkspace/fabui/settings/feature';
import { UserManagementPageComponent } from '@hcworkspace/fabui/settings/feature';

// Shop Settings
import { ShopSettingsPageComponent } from '@hcworkspace/fabui/shop/feature';
```

## 🎨 Component Template

### Minimal Settings Page (Copy & Paste)

```typescript
// my-settings.component.ts
import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SettingsLayoutComponent, SettingsTab } from '@hcworkspace/fabui/shared-ui';
import { ModusWcButton } from '@trimble-oss/moduswebcomponents-angular';

export type MySettingsTab = 'tab1' | 'tab2';

@Component({
  selector: 'fabui-my-settings',
  standalone: true,
  imports: [CommonModule, SettingsLayoutComponent, ModusWcButton],
  templateUrl: './my-settings.component.html',
  styleUrls: ['./my-settings.component.scss'],
})
export class MySettingsComponent {
  activeTab = signal<MySettingsTab>('tab1');
  
  tabs = computed<SettingsTab[]>(() => [
    { id: 'tab1', label: 'Tab 1', icon: 'home' },
    { id: 'tab2', label: 'Tab 2', icon: 'settings' },
  ]);

  onTabChange(tabId: string): void {
    this.activeTab.set(tabId as MySettingsTab);
  }
}
```

```html
<!-- my-settings.component.html -->
<fabui-settings-layout
  title="My Settings"
  subtitle="Description"
  [tabs]="tabs()"
  [activeTabId]="activeTab()"
  (tabChange)="onTabChange($event)">
  
  @switch (activeTab()) {
    @case ('tab1') {
      <div class="settings-panel">
        <div class="panel-section">
          <h2 class="section-title">Title</h2>
          <p class="section-description">Description</p>
        </div>
      </div>
    }
    @case ('tab2') {
      <!-- Content -->
    }
  }
</fabui-settings-layout>
```

```scss
// my-settings.component.scss
@import 'trimbleThemes/theme.scss';

.settings-panel {
  background: white;
  border-radius: 0.5rem;
  border: 1px solid #e5e7eb;
}

.panel-section {
  padding: 2rem;
}

.section-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--modus-primary, #252a2e);
  margin: 0 0 0.5rem 0;
}

.section-description {
  font-size: 0.875rem;
  color: var(--modus-gray-7, #6a6e79);
  margin: 0 0 1.5rem 0;
}
```

```typescript
// my-settings-page.component.ts
import { Component } from '@angular/core';
import { MySettingsComponent } from './my-settings.component';

@Component({
  selector: 'fabui-my-settings-page',
  standalone: true,
  imports: [MySettingsComponent],
  template: `<fabui-my-settings></fabui-my-settings>`,
})
export class MySettingsPageComponent {}
```

## 🔧 Add New Settings Page (6 Steps)

1. **Create files:**
   ```bash
   mkdir -p libs/fabui/settings/feature/src/lib/components/my-settings
   cd libs/fabui/settings/feature/src/lib/components/my-settings
   touch my-settings.component.{ts,html,scss}
   touch my-settings-page.component.ts
   ```

2. **Copy template above** → implement component

3. **Export in `src/index.ts`:**
   ```typescript
   export * from './lib/components/my-settings/my-settings.component';
   export * from './lib/components/my-settings/my-settings-page.component';
   ```

4. **Add route in `app.routes.ts`:**
   ```typescript
   {
     path: 'my-settings',
     loadComponent: () => import('@hcworkspace/fabui/settings/feature')
       .then(m => m.MySettingsPageComponent),
   }
   ```

5. **Test:** Navigate to `/settings/my-settings`

6. **Done!** ✅

## 🎯 Standard CSS Classes

```scss
// Layout
.settings-panel           // Main panel
.panel-section            // Section within panel
.section-header           // Header with action
.section-title            // Section heading
.section-description      // Section description

// Forms
.form-grid               // Responsive grid
.form-field              // Field container
.field-label             // Field label
.form-input              // Text input
.form-select             // Dropdown
.form-actions            // Button container

// Lists
.list-section            // List container
.item-card               // Item card
.item-info               // Item content
.item-actions            // Item buttons

// Search
.search-bar              // Search container

// Empty State
.empty-state             // Empty state
.empty-icon              // Large icon
```

## 🎨 Common UI Patterns

### Form Input
```html
<div class="form-field">
  <label class="field-label">Label</label>
  <input class="form-input" type="text" [value]="val()" 
         (input)="val.set($any($event.target).value)">
</div>
```

### Button
```html
<modus-wc-button color="primary" (buttonClick)="save()">
  Save
</modus-wc-button>
```

### Badge
```html
<modus-wc-badge color="success" size="small">Active</modus-wc-badge>
```

### Switch
```html
<modus-wc-switch [checked]="enabled()" 
                 (checkedChange)="enabled.set($event)">
</modus-wc-switch>
```

### Card
```html
<div class="item-card">
  <div class="item-info">
    <h3>Title</h3>
    <p>Description</p>
  </div>
  <div class="item-actions">
    <modus-wc-button size="sm">Edit</modus-wc-button>
  </div>
</div>
```

## 🎭 Material Icons

```
person, people, admin_panel_settings, security, verified,
tune, notifications, lock, home, settings, info, check_circle,
schedule, badge, folder_open, package, calendar, cube
```

View all: https://fonts.google.com/icons

## 📱 Responsive Breakpoints

```scss
@media (max-width: 768px) {
  // Mobile: single column, reduced padding
}

@media (min-width: 769px) and (max-width: 1024px) {
  // Tablet: medium layout
}

@media (min-width: 1025px) {
  // Desktop: full layout
}
```

## ✅ Checklist

### Before Creating
- [ ] Check if similar settings page exists
- [ ] Plan tab structure (2-4 tabs ideal)
- [ ] Identify data needed
- [ ] Choose UI pattern (form, list, grid, cards)

### During Creation
- [ ] Copy template from existing page
- [ ] Use TypeScript strict mode (no `any`)
- [ ] Import Trimble theme in SCSS
- [ ] Use Modus components
- [ ] Make responsive
- [ ] Export in `index.ts`
- [ ] Add route

### After Creation
- [ ] Test all tabs
- [ ] Test responsive design
- [ ] Check console for errors
- [ ] Verify no linter errors
- [ ] Test keyboard navigation

## 🐛 Common Issues

| Issue | Solution |
|-------|----------|
| Cannot find module | Check `tsconfig.base.json` path mapping |
| Styles not applying | Import Trimble theme first |
| Tabs not switching | Verify `activeTabId()` matches tab `id` |
| Icons not showing | Use valid Material Icon names with underscores |

## 📚 Full Documentation

- **Quick Start:** `libs/fabui/settings/feature/README.md`
- **Complete Guide:** `/SETTINGS-IMPLEMENTATION-GUIDE.md`
- **Architecture:** `/SETTINGS-ARCHITECTURE-COMPLETE.md`
- **Status:** `.cursor/rules/SETTINGS-MIGRATION-STATUS.md`

## 🎯 Examples

| Page | Location | Learn |
|------|----------|-------|
| Account Settings | `account-settings/` | Forms, switches |
| User Management | `user-management/` | Lists, cards, search |
| Shop Settings | `@hcworkspace/fabui/shop/feature` | Complete example |

---

**Need Help?** Check the README or implementation guides!  
**Last Updated:** November 7, 2025

