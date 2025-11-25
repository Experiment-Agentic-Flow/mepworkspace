# Modal Form Alignment Guide

> **Pattern for:** Consistent form field alignment when using Modus Web Components in modals

## 🎯 Purpose

This guide ensures that all form fields in modals are properly aligned, regardless of whether they are:
- Full-width components (text inputs, selects)
- Multi-column grid layouts (2-column, 3-column)
- Mixed component types (inputs, selects, dates, checkboxes)

## 📋 The Problem

Modus Web Components have internal Shadow DOM styling that can create alignment issues:
- Different components have different internal padding
- Grid layouts may not align with full-width components
- Manual styling leads to inconsistencies

## ✅ The Solution

Use the standardized SCSS mixins from `_modal-form-alignment.scss`.

---

## 🚀 Quick Start

### Step 1: Import the Partial

```scss
// your-modal.component.scss
@import 'trimbleThemes/theme.scss';
@import 'modal-form-alignment';

// Your modal styles below
```

### Step 2: Apply the Mixin

```scss
.modal-content {
  @include modal-form-alignment;
}

// For grid layouts
.form-row,
.form-row-two,
.form-row-three {
  @include modal-form-grid-alignment;
}
```

---

## 📐 Complete Example

### HTML Template

```html
<fabui-modal
  [visible]="showModal()"
  title="Create New Project"
  (closed)="closeModal()">
  
  <div class="modal-content">
    <!-- Full-width field -->
    <div class="form-field">
      <modus-wc-text-input
        label="Project Name"
        placeholder="Enter project name"
        [value]="projectName()"
        (valueChange)="onNameChange($event)">
      </modus-wc-text-input>
    </div>

    <!-- Full-width field -->
    <div class="form-field">
      <modus-wc-select
        label="Status"
        [options]="statusOptions"
        (valueChange)="onStatusChange($event)">
      </modus-wc-select>
    </div>

    <!-- 3-column grid row -->
    <div class="form-row form-row-three">
      <div class="form-field">
        <modus-wc-text-input
          label="Prefix"
          placeholder="Prefix"
          [value]="prefix()">
        </modus-wc-text-input>
      </div>
      <div class="form-field">
        <modus-wc-text-input
          label="Sequence"
          placeholder="Sequence"
          [value]="sequence()">
        </modus-wc-text-input>
      </div>
      <div class="form-field">
        <modus-wc-text-input
          label="Suffix"
          placeholder="Suffix"
          [value]="suffix()">
        </modus-wc-text-input>
      </div>
    </div>

    <!-- Full-width field after grid -->
    <div class="form-field">
      <modus-wc-text-input
        label="Number"
        placeholder="Auto-generated"
        [disabled]="true">
      </modus-wc-text-input>
    </div>
  </div>

  <div footer>
    <modus-wc-button color="secondary" size="sm" (buttonClick)="closeModal()">
      Cancel
    </modus-wc-button>
    <modus-wc-button color="primary" size="sm" (buttonClick)="submit()">
      Create Project
    </modus-wc-button>
  </div>
</fabui-modal>
```

### SCSS Component Styles

```scss
// your-modal.component.scss
@import 'trimbleThemes/theme.scss';
@import 'modal-form-alignment';

.modal-content {
  // ✅ Apply the alignment mixin
  @include modal-form-alignment;
  
  // Your custom modal content styles
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

// ✅ Apply grid alignment to form rows
.form-row,
.form-row-two,
.form-row-three {
  @include modal-form-grid-alignment;
  
  display: grid;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.form-row-two {
  grid-template-columns: 1fr 1fr;
}

.form-row-three {
  grid-template-columns: 1fr 1fr 1fr;
}

// Individual form fields
.form-field {
  display: flex;
  flex-direction: column;
  margin-bottom: 1.25rem;
  width: 100%;
  min-width: 0;
}
```

---

## 🎨 What the Mixins Do

### `@include modal-form-alignment`

**Apply to:** Modal content containers

**What it does:**
1. ✅ Ensures consistent box model (`box-sizing: border-box`)
2. ✅ Removes inherited padding from form field containers
3. ✅ Forces left/right alignment (`margin-left: 0`, `margin-right: 0`)
4. ✅ Makes all Modus components full-width (`width: 100%`)
5. ✅ Removes component-level margins and padding

**Result:** All form fields align at the same left edge, regardless of type.

---

### `@include modal-form-grid-alignment`

**Apply to:** Grid containers (`.form-row`, `.form-row-two`, `.form-row-three`)

**What it does:**
1. ✅ Aligns grid items to start (`align-items: start`)
2. ✅ Makes Modus components in grids full-width
3. ✅ Ensures consistent flex direction in grid cells

**Result:** Grid rows align perfectly with full-width components above/below them.

---

## 📋 Standard Form Field Classes

### Single Column Layout

```html
<div class="form-field">
  <modus-wc-text-input label="Field Name"></modus-wc-text-input>
</div>
```

### Two-Column Grid

```html
<div class="form-row form-row-two">
  <div class="form-field">
    <modus-wc-text-input label="First"></modus-wc-text-input>
  </div>
  <div class="form-field">
    <modus-wc-text-input label="Second"></modus-wc-text-input>
  </div>
</div>
```

```scss
.form-row-two {
  grid-template-columns: 1fr 1fr;
}
```

### Three-Column Grid

```html
<div class="form-row form-row-three">
  <div class="form-field">
    <modus-wc-text-input label="First"></modus-wc-text-input>
  </div>
  <div class="form-field">
    <modus-wc-text-input label="Second"></modus-wc-text-input>
  </div>
  <div class="form-field">
    <modus-wc-text-input label="Third"></modus-wc-text-input>
  </div>
</div>
```

```scss
.form-row-three {
  grid-template-columns: 1fr 1fr 1fr;
}
```

---

## 🚫 Common Mistakes to Avoid

### ❌ Don't Add Manual Padding to Components

```html
<!-- WRONG -->
<modus-wc-text-input style="padding: 10px"></modus-wc-text-input>
```

The mixin handles all padding automatically.

### ❌ Don't Use Inline Widths

```html
<!-- WRONG -->
<modus-wc-text-input style="width: 95%"></modus-wc-text-input>
```

The mixin ensures `width: 100%` for proper alignment.

### ❌ Don't Skip the Mixin for Grids

```scss
// WRONG - Grids without alignment mixin
.form-row-three {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  // Missing: @include modal-form-grid-alignment;
}
```

Always apply `@include modal-form-grid-alignment` to grid containers.

### ⚠️ Checkboxes Behave Differently

```html
<!-- Checkbox with inline label (correct behavior) -->
<div class="form-field">
  <modus-wc-checkbox
    label="Automatically sync user access"
    [checked]="enabled()">
  </modus-wc-checkbox>
</div>
```

**Why checkboxes don't need `width: 100%`:**
- Checkbox label is displayed **inline** with the checkbox control (to the right)
- Text inputs have labels **above** the input field
- Forcing `width: 100%` on checkboxes causes alignment issues
- The mixin handles checkboxes specially by:
  - NOT forcing full width
  - Using `::part(label)` to style the label (font-size, color)
  - Using `::ng-deep` to pierce Shadow DOM
  - Applying `display: flex` with `flex-direction: row !important` to force horizontal layout
  - Using CSS `order` property to ensure checkbox appears before label
  - Setting `gap: 0.5rem` for proper spacing between checkbox and label
  - Matching font-size (`0.875rem`) and color with standard form labels

---

## 🎯 Supported Modus Components

The alignment mixins work with all standard Modus Web Components:

- ✅ `modus-wc-text-input` - Full-width inputs
- ✅ `modus-wc-select` - Full-width dropdowns
- ✅ `modus-wc-date` - Full-width date pickers
- ✅ `modus-wc-number-input` - Full-width number inputs
- ✅ `modus-wc-textarea` - Full-width text areas
- ⚠️ `modus-wc-checkbox` - Special handling (inline label, doesn't need `width: 100%`)
- ⚠️ `modus-wc-radio` - Special handling (inline label, doesn't need `width: 100%`)

**Note:** Checkboxes and radios have different alignment behavior because their labels are inline with the control, not above it like other form components.

---

## 📱 Responsive Behavior

The mixins work seamlessly with responsive layouts:

```scss
.modal-content {
  @include modal-form-alignment;
}

// Make grids single-column on mobile
@media (max-width: 768px) {
  .form-row-two,
  .form-row-three {
    grid-template-columns: 1fr;
  }
}
```

---

## 🔄 When to Use This Pattern

**Always use when:**
- ✅ Creating modals with form inputs
- ✅ Mixing full-width and grid layouts
- ✅ Using multiple Modus component types
- ✅ Ensuring visual consistency

**Skip when:**
- ❌ Simple modals with only buttons (no forms)
- ❌ Custom layouts that don't use standard grid patterns

---

## 📚 Related Documentation

- **Modus 2.0 Components:** `.cursor/rules/modus-2.0-components.mdc`
- **FAB UI Architecture:** `.cursor/rules/fabui-architecture.mdc`
- **Page Layout Standards:** `.cursor/rules/page-layout-standards.mdc`

---

## ✅ Checklist: Adding Forms to Modals

- [ ] Import `_modal-form-alignment.scss` in component SCSS
- [ ] Apply `@include modal-form-alignment` to content container
- [ ] Apply `@include modal-form-grid-alignment` to grid rows
- [ ] Use standard class names (`.form-field`, `.form-row`, `.form-row-two`, `.form-row-three`)
- [ ] Verify alignment with Chrome DevTools
- [ ] Test with multiple component types
- [ ] Test responsive behavior on mobile

---

**Questions or Issues?**  
Refer to the actual implementation in `libs/fabui/learning/feature/src/lib/components/projects/projects.component.scss` for a working example.

**Last Updated:** November 12, 2025

