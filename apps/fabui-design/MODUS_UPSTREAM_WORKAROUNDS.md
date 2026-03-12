# Modus Web Components — Upstream Workarounds

This document tracks all `TODO(modus-upstream)` workarounds in the codebase. These are places where we use `::ng-deep`, `!important`, or other escape hatches because Modus WC doesn't expose the necessary CSS API (custom properties, `::part`, or component attributes).

**When Modus WC releases a fix for any of these, remove the workaround and use the native API.**

---

## 1. `modus-wc-badge` — layout CSS parts

**File:** `libs/fabui-design/viewer-3d/.../bom-panel.component.scss` (line ~57)

**Issue:** Need `::part(content)` or `custom-class` on the badge's inner `<span>` to control layout (inline-flex, icon alignment).

**Workaround:** `::ng-deep span.modus-badge { ... }`

---

## 2. `modus-wc-select` — dropdown z-index

**File:** `libs/fabui-design/viewer-3d/.../bom-panel.component.scss` (line ~125)

**Issue:** Need `--modus-wc-select-dropdown-z-index` or a z-index variable for fixed-position dropdowns that render inside scroll containers.

**Workaround:** `::ng-deep .modus-select-dropdown { z-index: ... }`

---

## 3. `modus-wc-side-panel` — inline layout mode

**File:** `libs/fabui-design/viewer-3d/.../viewer-3d.component.scss` (line ~91)

**Issue:** Need a `layout-mode="inline"` or `position="relative"` option so the side panel can participate in flex flow instead of always being absolutely positioned.

**Workaround:** `::ng-deep .modus-side-panel { position: relative; }`

---

## 4. `modus-wc-tabs` — equal-width tabs

**Files:**

- `libs/fabui-design/viewer-3d/.../model-panel-content.component.scss` (line ~258)
- `libs/fabui-design/viewer-3d/.../model-panel.component.scss` (line ~328)

**Issue:** Need an `equal-width-tabs` attribute or `::part(tablist)` / `::part(tab)` to style individual tabs to fill available width equally.

**Workaround:** `::ng-deep .modus-tabs .modus-tab { flex: 1; }`

---

## 5. `modus-wc-select` — container width control

**Files:**

- `libs/fabui-design/viewer-3d/.../bom-grid.component.scss` (line ~114)
- `libs/fabui-design/settings/.../settings.component.scss` (line ~116)

**Issue:** Need `::part(select-container)` or an `auto-width` attribute / `--modus-wc-select-width` CSS custom property to control the select container width.

**Workaround:** `::ng-deep .modus-select-container { width: ...; }`

---

## 6. `modus-wc-text-input` / `modus-wc-number-input` — input height control

**File:** `libs/fabui-design/settings/.../settings.component.scss` (line ~1801)

**Issue:** Need `::part(input-wrapper)` or a consistent input height CSS custom property (`--modus-wc-input-height`) for alignment within forms.

**Workaround:** `::ng-deep .modus-input-wrapper { height: ...; }`

---

## 7. `modus-wc-modal` — size CSS custom properties

**File:** `libs/fabui-design/shared/.../modal.component.scss` (line ~5)

**Issue:** Need `--modus-modal-width`, `--modus-modal-max-width`, `--modus-modal-max-height` CSS custom properties to control modal dimensions without `::ng-deep`.

**Workaround:** `::ng-deep .modus-wc-modal-box { width: ...; max-width: ...; }`

---

## 8. `modus-wc-date` — input width control

**File:** `libs/fabui-design/shared/.../filter-date-section.component.scss` (line ~73)

**Issue:** Need `::part(input)` or `--modus-wc-date-input-width` variable for `.modus-date` / `.modus-date-input` width control.

**Workaround:** `::ng-deep modus-wc-date .modus-date { width: ...; }`

---

## 9. `modus-wc-number-input` — hide increment/decrement buttons

**File:** `libs/fabui-design/shared/.../filter-range-section.component.scss` (line ~66)

**Issue:** Need a `hide-buttons` or `button-visibility` attribute on `modus-wc-number-input` to hide the increment/decrement buttons for range filter inputs.

**Workaround:** `::ng-deep modus-wc-number-input .increment-btn, .decrement-btn { display: none; }`

---

## Summary

| Workaround # | Component               | What's needed              | Count  |
| ------------ | ----------------------- | -------------------------- | ------ |
| 1            | `modus-wc-badge`        | `::part(content)`          | 1      |
| 2            | `modus-wc-select`       | dropdown z-index variable  | 1      |
| 3            | `modus-wc-side-panel`   | inline layout mode         | 1      |
| 4            | `modus-wc-tabs`         | equal-width-tabs attribute | 2      |
| 5            | `modus-wc-select`       | container width control    | 2      |
| 6            | `modus-wc-text-input`   | input height CSS property  | 1      |
| 7            | `modus-wc-modal`        | size CSS custom properties | 1      |
| 8            | `modus-wc-date`         | input width control        | 1      |
| 9            | `modus-wc-number-input` | hide-buttons attribute     | 1      |
| **Total**    |                         |                            | **11** |
