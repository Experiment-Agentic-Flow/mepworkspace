# Modus 2.0 Web Components - Permanent Fix

**Note:** This document applies to fabui-design app, which uses Modus 2.0 Angular wrappers exclusively. Other apps (ecui, hcui, sxui) use Modus 1.0 web components.

## Problem Statement

Modus Web Components (inputs, buttons) were failing to render with repeated `[object DOMException] [object HTMLElement]` in the console. The root cause was conflicting or missing registration of the Modus custom elements.

## Root Cause

We mixed two registration strategies:
- Manual `defineCustomElements()` in `main.ts`
- The APP_INITIALIZER inside `ModusAngularComponentsModule`

Calling both (or calling neither) produced duplicate or missing registrations, triggering DOMExceptions. Raw elements without Angular wrappers (e.g., `modus-wc-input-label`) also contributed.

## Solution

### 1. Single registration path (app module)

- Import `ModusAngularComponentsModule` in `app.module.ts`.
- Do **not** call `defineCustomElements()` in `main.ts`.
- Keep `CUSTOM_ELEMENTS_SCHEMA` at the app module (for web components surface); avoid per-component schemas.

### 2. Avoid raw elements without wrappers

**Before:**
```html
<modus-wc-input-label>Color</modus-wc-input-label> <!-- ❌ No Angular wrapper -->
```

**After:**
```html
<label class="form-label">Color</label> <!-- ✅ Standard HTML -->
```

## Complete Pattern

### Component Setup (Modus 2.0)

```typescript
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  ModusWcButton,
  ModusWcTextInput,
  ModusWcSelect,
  ModusWcSwitch
} from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'fabui-settings',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButton,
    ModusWcTextInput,
    ModusWcSelect,
    ModusWcSwitch
  ],
  // ✅ NO schemas: [CUSTOM_ELEMENTS_SCHEMA] needed!
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
})
export class SettingsComponent {
  // Component logic
}
```

### Template Usage

```html
<!-- ✅ CORRECT: Use Angular wrapper components -->
<modus-wc-text-input
  label="Full Name"
  [value]="fullName"
  (valueChange)="onNameChange($event)">
</modus-wc-text-input>

<modus-wc-button 
  color="primary" 
  (buttonClick)="onSave()">
  Save Changes
</modus-wc-button>

<!-- ✅ CORRECT: Use standard HTML for labels -->
<label class="form-label">Color</label>
<input type="color" [value]="color" (change)="onColorChange($event)">

<!-- ❌ WRONG: Don't use raw web components without wrappers -->
<modus-wc-input-label>Label</modus-wc-input-label>
```

## Why This Works

1. `ModusAngularComponentsModule` runs an APP_INITIALIZER that registers the web components exactly once before Angular bootstraps.
2. No manual `defineCustomElements()` avoids duplicate registration and DOMExceptions.
3. `CUSTOM_ELEMENTS_SCHEMA` at the app module allows the custom elements surface while keeping standalone components typed via Angular wrappers.

## Components That Have Angular Wrappers

All common Modus components have Angular wrappers:

- ✅ `ModusWcButton` → `<modus-wc-button>`
- ✅ `ModusWcTextInput` → `<modus-wc-text-input>`
- ✅ `ModusWcSelect` → `<modus-wc-select>`
- ✅ `ModusWcSwitch` → `<modus-wc-switch>`
- ✅ `ModusWcCheckbox` → `<modus-wc-checkbox>`
- ✅ `ModusWcBadge` → `<modus-wc-badge>`
- ✅ `ModusWcCard` → `<modus-wc-card>`
- ✅ `ModusWcTextarea` → `<modus-wc-textarea>`
- ✅ `ModusWcDate` → `<modus-wc-date>`
- ✅ `ModusWcNumberInput` → `<modus-wc-number-input>`
- ✅ `ModusWcChip` → `<modus-wc-chip>`
- ✅ `ModusWcIcon` → `<modus-wc-icon>`
- ✅ `ModusWcTooltip` → `<modus-wc-tooltip>`
- ✅ `ModusWcAlert` → `<modus-wc-alert>`
- ✅ `ModusWcLoader` → `<modus-wc-loader>`
- ✅ `ModusWcProgress` → `<modus-wc-progress>`

## Components That DON'T Have Wrappers

These should be replaced with standard HTML:

- ❌ `modus-wc-input-label` → Use `<label class="form-label">`
- ❌ Any other raw web component → Check if there's an Angular wrapper first

## Testing Checklist

- [ ] `ModusAngularComponentsModule` imported in `app.module.ts`
- [ ] No `defineCustomElements()` in `main.ts`
- [ ] Standalone components import Modus wrappers (no raw elements)
- [ ] App module retains `CUSTOM_ELEMENTS_SCHEMA` (standalone components do not)
- [ ] Inputs/buttons render and emit events
- [ ] Browser console has no `[object DOMException]`
- [ ] Build passes

## Prevention

1. Use `ModusAngularComponentsModule` as the single registration point.
2. Do not call `defineCustomElements()` in `main.ts`.
3. Prefer Angular wrappers; avoid raw elements without wrappers.
4. Keep `CUSTOM_ELEMENTS_SCHEMA` only at the app module; avoid per-component schemas.
5. Re-check this doc and `.cursor/rules/modus-2.0-components.mdc` before adding Modus components.

## References

- Modus 2.0 Documentation: `apps/fabui-design/.cursor/rules/modus-2.0-components.mdc`
- Package: `@trimble-oss/moduswebcomponents-angular@1.0.0-ng19`
- Modus Storybook: https://modus-web-components.trimble.com/
