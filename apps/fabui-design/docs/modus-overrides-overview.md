# Modus Web Components 2.0 — Current Override Overview

> **Purpose**: fabui-design is the design guideline that developers reference when rebuilding fabui. This document catalogs every CSS override currently applied to Modus Web Components so developers know exactly what deviates from Modus defaults and why.

> **Decision table**: For implementation planning and removal feasibility, see:
> `apps/fabui-design/docs/modus-overrides-decision-table.md`

> **Last audited**: 2026-02-17 (inventory + keep/simplify/remove classification pass)

---

## Override Techniques (preferred → last resort)

| Technique                                                               | Stability  | When to Use                                      |
| ----------------------------------------------------------------------- | ---------- | ------------------------------------------------ |
| **Modus attributes** (`size`, `variant`, `full-width`, `icon-only`)     | ✅ Best    | Always prefer this first                         |
| **CSS Custom Properties** (`--modus-wc-*`)                              | ✅ Stable  | Theming and appearance customization             |
| **`::part()` selectors**                                                | ✅ Stable  | Target named shadow DOM parts                    |
| **`custom-class` attribute**                                            | ✅ Stable  | Add classes for custom styling (applies to host) |
| **Component CSS custom properties** (`--panel-header-*`, `--toolbar-*`) | ✅ Stable  | Cross-component theming via inheritance          |
| **Direct tag selectors** (`modus-wc-button { }`)                        | ⚠️ Medium  | Layout properties only (width, flex, display)    |
| **`:host-context()`**                                                   | ⚠️ Medium  | Theme-aware styling based on ancestor context    |
| **`::ng-deep`**                                                         | 🔴 Fragile | Last resort — will break on Modus updates        |

---

## Summary

| Component                                               | Override types | Severity  | Primary Technique                                |
| ------------------------------------------------------- | -------------- | --------- | ------------------------------------------------ |
| [modus-wc-navbar](#modus-wc-navbar)                     | 5              | 🔴 High   | `::ng-deep`, tag selectors                       |
| [modus-wc-side-navigation](#modus-wc-side-navigation)   | 6              | ⚠️ Medium | Tag selectors, `!important`                      |
| [modus-wc-text-input](#modus-wc-text-input)             | 6              | 🔴 High   | `::ng-deep` (6 blocks across 3 files)            |
| [modus-wc-select](#modus-wc-select)                     | 2              | 🔴 High   | `::ng-deep` (4 blocks across 3 files)            |
| [modus-wc-tabs](#modus-wc-tabs)                         | 3              | 🔴 High   | `::ng-deep`                                      |
| [modus-wc-side-panel](#modus-wc-side-panel)             | 1              | 🔴 High   | `::ng-deep`                                      |
| [modus-wc-checkbox / radio](#modus-wc-checkbox--radio)  | 2              | ✅ Stable | `::part(label)`, CSS vars                        |
| [modus-wc-number-input](#modus-wc-number-input)         | 2              | 🔴 High   | `::ng-deep`                                      |
| [modus-wc-modal](#modus-wc-modal)                       | 1              | ⚠️ Medium | `::ng-deep` via `custom-class`                   |
| [modus-wc-date](#modus-wc-date)                         | 1              | 🔴 High   | `::ng-deep`                                      |
| [modus-wc-badge](#modus-wc-badge)                       | 1              | 🔴 High   | `::ng-deep`                                      |
| [modus-wc-button](#modus-wc-button)                     | 3              | ✅ Stable | CSS vars, tag selectors                          |
| [modus-wc-collapse](#modus-wc-collapse)                 | 2              | ✅ Stable | Global tag selector, CSS vars                    |
| [modus-wc-progress](#modus-wc-progress)                 | 1              | ✅ Stable | `custom-class` direct selector                   |
| [modus-wc-chip](#modus-wc-chip)                         | 1              | ✅ Stable | CSS vars via `[custom-class]` attribute selector |
| [modus-wc-icon](#modus-wc-icon)                         | 2              | ✅ Stable | CSS vars                                         |
| [modus-wc-autocomplete](#modus-wc-autocomplete)         | 2              | 🔴 High   | `::ng-deep`                                      |
| [modus-icons (font)](#modus-icons-font)                 | 3              | 🔴 High   | `!important`                                     |
| [Global theme vars](#global-theme-variables)            | ~10            | ✅ Stable | CSS vars on `:root`                              |
| [Global component defaults](#global-component-defaults) | 2              | ✅ Stable | Global tag selectors in `styles.scss`            |

**No overrides**: `modus-wc-alert`, `modus-wc-toast`, `modus-wc-tooltip`, `modus-wc-loader`, `modus-wc-skeleton`, `modus-wc-accordion`, `modus-wc-button-group`, `modus-wc-switch`, `modus-wc-radio` (standalone), `modus-wc-textarea`

---

## Detailed Override Catalog

### modus-wc-navbar

| Override                    | Why                                                               | Files                                        | Technique                                                    |
| --------------------------- | ----------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------ |
| Hide main menu dropdown     | fabui uses custom side navigation, not the navbar's built-in menu | `fabui-layout.component.scss`                | `::ng-deep .main-menu { display: none !important }` 🔴       |
| Hide Trimble logo           | Custom branding                                                   | `styles.scss`                                | Tag selector `.trimble-logo { display: none !important }` 🔴 |
| Background override (light) | White background instead of gradient                              | `styles.scss`, `fabui-layout.component.scss` | CSS var `--modus-wc-color-base-page` + tag selector ⚠️       |
| Background override (dark)  | Dark surface color                                                | `styles.scss`, `fabui-layout.component.scss` | `[data-theme] modus-wc-navbar` ⚠️                            |
| No gradient / shadow        | Flat appearance with subtle shadow                                | `styles.scss`                                | `background-image: none !important; box-shadow` ⚠️           |

**Upstream needs**: `show-menu`, `show-logo` attributes; `--modus-wc-navbar-background` token.

---

### modus-wc-side-navigation

| Override                | Why                                                               | Files                         | Technique                                   |
| ----------------------- | ----------------------------------------------------------------- | ----------------------------- | ------------------------------------------- |
| Push layout positioning | `position: relative`, `flex-shrink: 0` for flex-based push layout | `fabui-layout.component.scss` | Tag selector + `!important` ⚠️              |
| Mobile overlay layout   | Fixed positioning with z-index at mobile breakpoint               | `fabui-layout.component.scss` | `.is-mobile` class ⚠️                       |
| Background/shadow       | White background, subtle shadow, matching navbar                  | `styles.scss`                 | Tag selector `.modus-wc-side-navigation` ⚠️ |
| Icon sizing             | `--modus-wc-icon-size: 20px` for compact nav                      | `styles.scss`                 | CSS var + `!important` ⚠️                   |
| Menu item text overflow | `white-space: nowrap` to prevent wrapping during collapse         | `styles.scss`                 | Tag selector `.modus-wc-menu-item` ⚠️       |
| Dark mode background    | Matching dark surface color                                       | `styles.scss`                 | `[data-theme]` selector ⚠️                  |

**Upstream needs**: `layout-mode="push"` attribute, `truncate` attribute on menu items.

---

### modus-wc-text-input

| Override                  | Why                                                                  | Files                                                             | Technique                                                        |
| ------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------- |
| Tag input padding-right   | Extra padding for chip/clear button overlay                          | `create-project-wizard.component.scss`                            | `::ng-deep input { padding-right: 48px !important }` 🔴          |
| Disabled input background | Custom gray background for disabled/readonly fields                  | `projects.component.scss`                                         | `::ng-deep label.modus-wc-text-input { background-color }` 🔴    |
| Input label color         | Labels don't adapt to dark mode / custom themes                      | `projects.component.scss`, `create-project-wizard.component.scss` | `::ng-deep .modus-wc-input-label-host` 🔴                        |
| Input height alignment    | Text-input height must match adjacent DX DateBox (40px)              | `settings.component.scss`                                         | `::ng-deep label.modus-wc-text-input { height: 40px }` 🔴        |
| Input padding             | Custom left/right padding for search box context                     | `settings.component.scss`                                         | `::ng-deep input { padding-left/right: 1rem }` 🔴                |
| Tag-input margin/position | Remove bottom margin and position container for overlaid icon button | `create-project-wizard.component.scss`                            | `::ng-deep .modus-wc-text-input, .modus-text-input-container` 🔴 |

> **Note**: `width: 100%; display: block` previously repeated in 16+ files is now a global rule in `styles.scss`.

**Upstream needs**: `::part(input)` or `--modus-wc-input-padding-right` token; `--modus-wc-input-background-color` dark mode token; `--modus-wc-input-height` token.

---

### modus-wc-select

| Override         | Why                                         | Files                                                     | Technique                                                                  |
| ---------------- | ------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------------------- |
| Dropdown z-index | Select dropdown hidden behind panels/modals | `bom-panel.component.scss`                                | `::ng-deep .modus-select-dropdown { z-index: 10001 !important }` 🔴        |
| Width/max-width  | Match select width to container             | `settings.component.scss` (×2), `bom-grid.component.scss` | `::ng-deep .modus-select-wrapper, .modus-select-button { width: 100% }` 🔴 |

**Upstream needs**: `--modus-wc-select-dropdown-z-index` token, `full-width` attribute or `::part(select-container)`.

---

### modus-wc-tabs

| Override            | Why                                              | Files                                                              | Technique                             |
| ------------------- | ------------------------------------------------ | ------------------------------------------------------------------ | ------------------------------------- |
| Tab equal width     | Tabs need `flex: 1` for equal distribution       | `model-panel.component.scss`, `model-panel-content.component.scss` | `::ng-deep .modus-tab { flex: 1 }` 🔴 |
| Tab text truncation | Long tab labels need `text-overflow: ellipsis`   | Same files                                                         | `::ng-deep .modus-tab` 🔴             |
| Width/display       | `width: 100%; display: block` for container fill | Same files                                                         | Tag selector ✅                       |

**Upstream needs**: `equal-width` attribute or `::part(tab)` for sizing control.

---

### modus-wc-side-panel

| Override                | Why                                                                 | Files                      | Technique                                                                                      |
| ----------------------- | ------------------------------------------------------------------- | -------------------------- | ---------------------------------------------------------------------------------------------- |
| Internal layout rewrite | Side panel needs inline flex layout instead of absolute positioning | `viewer-3d.component.scss` | `::ng-deep .modus-side-panel { position: relative, display: flex, flex-direction: column }` 🔴 |

**Upstream needs**: `layout-mode="inline"` attribute.

---

### modus-wc-checkbox / radio

| Override              | Why                                                 | Files                                                 | Technique          |
| --------------------- | --------------------------------------------------- | ----------------------------------------------------- | ------------------ |
| Label font-size/color | Design specifies 0.9375rem labels with custom color | `_modal-form-alignment.scss`, filter panel components | `::part(label)` ✅ |
| Label spacing         | Custom `margin-left` between control and label      | `_modal-form-alignment.scss`                          | `::part(label)` ✅ |

> **Note**: `::ng-deep label/span` fallbacks were removed in Pass 1 — `::part(label)` handles all label styling.

---

### modus-wc-number-input

| Override                         | Why                                         | Files                                 | Technique                                                              |
| -------------------------------- | ------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------- |
| Hide increment/decrement buttons | Filter inputs should be plain number fields | `filter-range-section.component.scss` | `::ng-deep .modus-number-input-button { display: none !important }` 🔴 |
| Text alignment                   | Centered numbers in range filters           | `filter-range-section.component.scss` | `::ng-deep input { text-align: center }` 🔴                            |

**Upstream needs**: `show-buttons="false"` or `hide-buttons` attribute, `text-align` prop.

---

### modus-wc-modal

| Override   | Why                                                    | Files                  | Technique                                                             |
| ---------- | ------------------------------------------------------ | ---------------------- | --------------------------------------------------------------------- |
| Box sizing | Custom width (800px), max-width (90vw), min/max-height | `modal.component.scss` | `::ng-deep .fabui-modal .modus-wc-modal-box` (uses `custom-class`) ⚠️ |

**Upstream needs**: `--modus-modal-width`, `--modus-modal-max-width`, `--modus-modal-max-height` CSS custom properties.

---

### modus-wc-date

| Override                   | Why                                                | Files                                | Technique                                  |
| -------------------------- | -------------------------------------------------- | ------------------------------------ | ------------------------------------------ |
| Internal full-width sizing | Date input internal elements should fill container | `filter-date-section.component.scss` | `::ng-deep .modus-date { width: 100% }` 🔴 |

> **Note**: Host-level `width: 100%; display: block` is now a global rule in `styles.scss`.

**Upstream needs**: `full-width` attribute or `::part(input)`.

---

### modus-wc-badge

| Override       | Why                                           | Files                      | Technique                                                              |
| -------------- | --------------------------------------------- | -------------------------- | ---------------------------------------------------------------------- |
| Icon alignment | Badge with inline icon doesn't align properly | `bom-panel.component.scss` | `::ng-deep span.modus-badge { display: flex; align-items: center }` 🔴 |

**Upstream needs**: `::part(content)` or fix internal flexbox alignment.

---

### modus-wc-button

| Override                | Why                                                          | Files                                                                       | Technique                              |
| ----------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------- | -------------------------------------- |
| `pointer-events: auto`  | Buttons inside disabled containers must remain clickable     | `color-by-overlay.component.scss`, `project-details.component.scss`         | Tag selector ✅                        |
| `min-width: auto`       | Compact buttons in filter panels shouldn't enforce min-width | `filter-date-section.component.scss`, `filter-range-section.component.scss` | Tag selector ✅                        |
| Dark mode context color | Button base color override for dark card context             | `assembly-list-item.component.scss`                                         | CSS var `--modus-wc-color-base-200` ✅ |

---

### modus-wc-collapse

| Override                 | Why                                                                       | Files                         | Technique                                        |
| ------------------------ | ------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------ |
| Block layout + no margin | `width: 100%; display: block; margin-bottom: 0` for stacked filter panels | `styles.scss` (global)        | Global tag selector ✅                           |
| Compact padding          | Tighter padding in filter contexts                                        | `filter-panel.component.scss` | CSS var `--modus-wc-collapse-padding: 0.5rem` ✅ |

> **Note**: The collapse global rule replaced 7 identical per-component overrides (Pass 2).

---

### modus-wc-progress

| Override           | Why                                     | Files                              | Technique                                                               |
| ------------------ | --------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------- |
| Compact bar height | 4px progress bars in work package cards | `work-package-card.component.scss` | `modus-wc-progress.card-progress { height: 4px }` via `custom-class` ✅ |

> **Note**: Changed from `::ng-deep .card-progress` + `::part(progress-bar)` fallback to direct host selector in Pass 3.

---

### modus-wc-chip

| Override           | Why                          | Files                     | Technique                                                            |
| ------------------ | ---------------------------- | ------------------------- | -------------------------------------------------------------------- |
| Action chip colors | Primary-colored action chips | `settings.component.scss` | CSS vars `--modus-chip-*` via `[custom-class]` attribute selector ✅ |

> **Note**: Dead chip status CSS (chip-complete/in-progress/in-review/not-started/on-hold) was removed in Pass 4. Dead chip-pill CSS was removed in Pass 5. Status chips use the `<fabui-status-chip>` component with inline styles. Action chip styling uses `modus-wc-chip[custom-class="chip-action"]` attribute selector — CSS vars set on the host inherit through shadow DOM, no `::ng-deep` needed.

---

### modus-wc-icon

| Override       | Why                                                  | Files                                                     | Technique                          |
| -------------- | ---------------------------------------------------- | --------------------------------------------------------- | ---------------------------------- |
| Context colors | Status-specific icon colors (success, danger, brand) | `card.component.scss`, `work-package-card.component.scss` | CSS var `--modus-wc-icon-color` ✅ |
| Spacing        | `padding-inline-end: 4px` in settings                | `settings.component.scss`                                 | Tag selector ✅                    |

---

### modus-wc-autocomplete

| Override              | Why                                                | Files                     | Technique                                       |
| --------------------- | -------------------------------------------------- | ------------------------- | ----------------------------------------------- |
| Dark mode label color | Autocomplete label doesn't adapt to dark mode      | `projects.component.scss` | `::ng-deep .modus-wc-input-label-host` 🔴       |
| Dropdown menu styling | Custom background/border for autocomplete dropdown | `projects.component.scss` | `::ng-deep .menu, ul { background, border }` 🔴 |

**Upstream needs**: Dark mode token support for labels, `--modus-wc-autocomplete-dropdown-*` tokens.

---

### modus-icons (font)

| Override                           | Why                                                                                                   | Files                             | Technique                                               |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------- |
| Font-face loading + class          | Icons don't render without explicit `@font-face` and `.modus-icons { font-family }` with `!important` | `styles.scss`                     | Global `@font-face` + `!important` 🔴                   |
| Icon alignment in project-settings | Icons inside DevExtreme-styled inputs need `font-size`                                                | `project-settings.component.scss` | `::ng-deep .modus-icons { font-size }` 🔴               |
| DevExtreme calendar icons          | DX DateBox uses modus-icons font for calendar arrows                                                  | `styles.scss`                     | `::before { font-family: 'modus-icons' !important }` 🔴 |

> **Note**: Redundant `font-family` re-declarations were removed from `project-settings.component.scss` in Pass 1 — the global `styles.scss` rule covers all components.

**Upstream needs**: Self-contained font loading within Modus components.

---

### Global Component Defaults

**File**: `apps/fabui-design/src/styles.scss`

These global rules consolidate per-component overrides that were repeated across 16+ files:

| Rule                                                       | Components                                                                                                                       | Why                                                                        |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `width: 100%; display: block`                              | `modus-wc-text-input`, `modus-wc-select`, `modus-wc-date`, `modus-wc-number-input`, `modus-wc-textarea`, `modus-wc-autocomplete` | Form controls need full-width block layout by default                      |
| `width: 100%; display: block; margin-bottom: 0 !important` | `modus-wc-collapse`                                                                                                              | Collapses need block layout with no bottom margin in stacked filter panels |

---

## Global Theme Variables

**File**: `apps/fabui-design/src/styles.scss`

These `:root` overrides establish the fabui-design theme. This is the **correct and intended** approach for theming.

| Category            | Variables                                                                                                           | Count |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- | ----- |
| Page/surface colors | `--modus-wc-color-base-page`, `--modus-wc-color-base-100`, `--modus-wc-color-base-200`, `--modus-wc-color-base-300` | 4     |
| Dark mode           | All above + `--modus-wc-color-base-content`, `--modus-wc-color-base-content-secondary`                              | 6     |

---

## Shared SCSS Partials

| Partial                           | Location                                     | Purpose                                                                                |
| --------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------- |
| `_page-header.scss`               | `apps/fabui-design/src/styles/`              | Consistent page title, subtitle, actions layout                                        |
| `_modal-form-alignment.scss`      | `apps/fabui-design/src/styles/`              | Form field alignment in modals (simplified — `width/display` now global)               |
| `_mixins.scss` (`disabled-state`) | `apps/fabui-design/src/styles/`              | Canonical reusable mixin for `opacity + pointer-events: none`                          |
| `_dx-datebox-theme.scss`          | `apps/fabui-design/src/styles/`              | DX DateBox Modus field theme: `dx-datebox-modus-light`, `dx-datebox-modus-dark` mixins |
| `_sidebar-detail-item.scss`       | `libs/.../project-details-sidebar/sections/` | Shared `.detail-item` styles for sidebar detail/metadata sections                      |

---

## Cross-Component CSS Custom Properties

These CSS custom properties were added to our own components to replace `::ng-deep` with inheritable theming:

| Property                                 | Component           | Set By                   | Purpose                        |
| ---------------------------------------- | ------------------- | ------------------------ | ------------------------------ |
| `--panel-header-min-height`              | `side-panel-header` | `side-panel`             | Compact header in sheet mode   |
| `--panel-header-padding`                 | `side-panel-header` | `side-panel`             | Reduced padding in sheet mode  |
| `--panel-header-gap`                     | `side-panel-header` | `side-panel`             | Tighter spacing in sheet mode  |
| `--panel-header-title-font-size`         | `side-panel-header` | `side-panel`             | Smaller title in sheet mode    |
| `--toolbar-border-top-left-radius`       | `floating-toolbar`  | `docked-panel-container` | Zero-out connected-edge radius |
| `--toolbar-border-top-right-radius`      | `floating-toolbar`  | `docked-panel-container` | Zero-out connected-edge radius |
| `--toolbar-border-bottom-left-radius`    | `floating-toolbar`  | `docked-panel-container` | Zero-out connected-edge radius |
| `--toolbar-border-bottom-right-radius`   | `floating-toolbar`  | `docked-panel-container` | Zero-out connected-edge radius |
| `--toolbar-border-top/right/bottom/left` | `floating-toolbar`  | `docked-panel-container` | Remove connected-edge border   |

---

## Recommendations for Modus Team

These upstream features would eliminate the remaining `::ng-deep` overrides targeting Modus internals:

| Feature Needed                                      | Components               | Impact                                              |
| --------------------------------------------------- | ------------------------ | --------------------------------------------------- |
| `::part(input)` / `--modus-wc-input-padding-right`  | text-input               | Eliminates 2 `::ng-deep` blocks (tag-input padding) |
| `--modus-wc-input-background-color` dark mode token | text-input               | Eliminates 1 `::ng-deep` block (disabled bg)        |
| `--modus-wc-input-height` token                     | text-input               | Eliminates 1 `::ng-deep` block (DX alignment)       |
| Dark mode color tokens on `modus-wc-input-label`    | text-input, autocomplete | Eliminates 3 `::ng-deep` blocks (label colors)      |
| `show-buttons="false"` attribute                    | number-input             | Eliminates 1 `::ng-deep` block                      |
| `full-width` attribute or `::part(input)`           | date                     | Eliminates 1 `::ng-deep` block                      |
| `--modus-wc-select-dropdown-z-index` token          | select                   | Eliminates 1 `::ng-deep` block                      |
| `::part(select-container)` or width CSS property    | select                   | Eliminates 3 `::ng-deep` blocks                     |
| `--modus-modal-width/max-width/max-height` tokens   | modal                    | Eliminates 1 `::ng-deep` block                      |
| `::part(content)` / alignment fix                   | badge                    | Eliminates 1 `::ng-deep` block                      |
| `layout-mode="inline"`                              | side-panel               | Eliminates 1 `::ng-deep` block                      |
| `show-menu` / `show-logo` attributes                | navbar                   | Eliminates 1 `::ng-deep` block                      |
| `equal-width` / `::part(tab)`                       | tabs                     | Eliminates 2 `::ng-deep` blocks                     |
| Self-contained icon font loading                    | icons                    | Eliminates global `!important` hacks                |

---

## Metrics

> **Note**: "Current" values are precisely counted (2026-02-16 audit). "Original" values were rough estimates before cleanup began.

| Metric                                              | Current | Original (est.) | Change                              |
| --------------------------------------------------- | ------- | --------------- | ----------------------------------- |
| `::ng-deep` blocks targeting Modus WC internals     | 12      | ~17             | -5                                  |
| `::ng-deep` blocks targeting own DOM                | 0       | ~23             | -23 (100%)                          |
| `::ng-deep` blocks targeting own child components   | 1       | ~28             | -27 (96%)                           |
| `::ng-deep` blocks for DevExtreme theming           | 9       | ~9              | — (deduplicated via shared partial) |
| `::ng-deep` blocks for Modus form control internals | 11      | ~7              | +4 (recounted more precisely)       |
| **Total `::ng-deep` blocks**                        | **33**  | **~84**         | **-51 (61%)**                       |
| `::part()` overrides (stable API)                   | 10      | ~5              | +5                                  |
| CSS custom property overrides (non-`:root`)         | ~18     | ~10             | +8                                  |
| Direct tag selector overrides (layout)              | ~14     | ~20             | -6 (moved to global)                |
| Global `:root` theme variables                      | 10      | ~11             | —                                   |
| Components with zero overrides                      | 10      | 10              | —                                   |
| DX DateBox lines deduplicated                       | ~460    | —               | via `_dx-datebox-theme.scss`        |
| Dead CSS blocks removed                             | 3       | —               | chip status + chip-pill dead CSS    |

<details>
<summary>Precise block inventory (click to expand)</summary>

**Modus WC internals (12 blocks):**

- `fabui-layout.component.scss:27` — navbar `.main-menu` hide
- `settings.component.scss:118` — select wrapper width
- `settings.component.scss:308` — select wrapper width (2nd instance)
- `bom-panel.component.scss:58` — badge `span.modus-badge` alignment
- `bom-panel.component.scss:126` — select dropdown z-index
- `bom-grid.component.scss:115` — select container width
- `viewer-3d.component.scss:92` — side-panel layout rewrite
- `filter-date-section.component.scss:83` — date internal width
- `filter-range-section.component.scss:76` — number-input hide buttons
- `model-panel-content.component.scss:259` — tabs equal width
- `model-panel.component.scss:329` — tabs equal width
- `modal.component.scss:6` — modal box sizing

**Modus form control internals (11 blocks):**

- `create-project-wizard.component.scss:701` — input label padding, checkbox host
- `create-project-wizard.component.scss:1631` — text-input margin-bottom
- `create-project-wizard.component.scss:1635` — input-label margin-bottom
- `create-project-wizard.component.scss:1640` — text-input container position
- `create-project-wizard.component.scss:1644` — input padding-right (tag-input)
- `create-project-wizard.component.scss:1874` — input padding-right (responsive)
- `settings.component.scss:970` — input padding
- `settings.component.scss:1803` — text-input height alignment
- `projects.component.scss:1270` — input label color + textarea
- `projects.component.scss:1291` — disabled text-input background
- `projects.component.scss:1322` — autocomplete label + dropdown

**Own child components (1 block):**

- `viewer-3d.component.scss:156` — fab-3d-viewer loading overlay

**DevExtreme theming (9 blocks):**

- `create-project-wizard.component.scss:38` — DX DateBox light (mixin)
- `create-project-wizard.component.scss:1893` — DX DateBox dark (mixin)
- `project-settings.component.scss:47` — DX DateBox light + calendar (mixin)
- `project-details.component.scss:2696` — DX DataGrid
- `projects.component.scss:1997` — DX DataGrid
- `card.component.scss:645` — DX DataGrid
- `bom-grid.component.scss:430` — DX DataGrid (main)
- `bom-grid.component.scss:1679` — DX DataGrid (group panel)
- `work-packages-table.component.scss:9` — DX DataGrid

</details>

---

## Cleanup Changelog

### 2026-02-16 — Override Reduction Pass 1

**Removed `::ng-deep` fallbacks (replaced with `::part()`):**

- `_modal-form-alignment.scss` — removed `::ng-deep label/span` fallback for checkbox/radio (using `::part(label)`)
- `projects.component.scss` — removed `::ng-deep label/span` fallback for `.form-field modus-wc-checkbox`
- `settings.component.scss` — removed `::ng-deep .modus-chip` fallback for pill shape (using `::part(chip)`)
- `work-packages-filter-panel-content.component.scss` — replaced `::ng-deep label` with `::part(label)` (light + dark modes)
- `filter-panel-content.component.scss` (viewer-3d) — replaced `::ng-deep label` with `::part(label)` (light + dark modes)

**Replaced `::ng-deep` with `:host-context` (own DOM, not Modus shadow DOM):**

- `projects.component.scss` — stat-icon dark mode and quick-view sidebar dark mode

**Removed redundant `modus-icons` font-family overrides:**

- `project-settings.component.scss` — removed 3 `::ng-deep .modus-icons` blocks (global `styles.scss` already sets this); kept only font-size overrides needed for compact contexts

**Standardized upstream TODO comments:**

- All remaining `::ng-deep` blocks targeting Modus internals now use `TODO(modus-upstream)` with a specific feature request description
- Replaced generic `TODO: fragile` comments with actionable upstream requests

**New shared utilities:**

- Added canonical `disabled-state` mixin to `_mixins.scss` for the `opacity + pointer-events` pattern and removed duplicate standalone partial

### 2026-02-16 — Override Reduction Pass 2

**Moved repeated Modus component overrides to global `styles.scss`:**

- `modus-wc-collapse` — `width: 100%; display: block; margin-bottom: 0 !important` (was repeated in 7 component files)
- `modus-wc-text-input`, `modus-wc-select`, `modus-wc-date`, `modus-wc-number-input`, `modus-wc-textarea`, `modus-wc-autocomplete` — `width: 100%; display: block` (was repeated in 16+ files via `_modal-form-alignment` mixin and per-component rules)
- Simplified `_modal-form-alignment.scss` and `modal-form-grid-alignment` mixins to remove now-redundant `width/display` declarations

**Removed per-component collapse overrides (now global):**

- `filter-range-section.component.scss`
- `filter-date-section.component.scss`
- `filter-section.component.scss` (shared + viewer-3d)
- `filter-chips-section.component.scss`
- `filter-panel.component.scss` (kept component-specific `--modus-wc-collapse-padding`)
- `projects-filter-panel-content.component.scss`
- `work-packages-filter-panel-content.component.scss`

**Removed per-component form control `width/display` overrides (now global):**

- `filter-section.component.scss` (shared + viewer-3d) — `modus-wc-text-input`
- `filter-date-section.component.scss` — `modus-wc-date`
- `projects.component.scss` — `modus-wc-autocomplete` (kept box-sizing/margin/position)

**Eliminated 23 `::ng-deep` blocks from `project-details-sidebar.component.scss`:**

- Moved child component styles into their own SCSS files (proper Angular encapsulation)
- Created new component SCSS files: `project-info-box.component.scss`, `project-details-section.component.scss`, `project-metadata-section.component.scss`, `project-tags-section.component.scss`
- Created shared partial `_sidebar-detail-item.scss` for `.detail-item` styles (used by details + metadata sections)
- Wired up `styleUrls` in all 4 child component TS files
- `project-stats-grid.component.scss` already had complete styles — parent `::ng-deep` was pure duplication
- Parent sidebar SCSS is now `::ng-deep`-free

### 2026-02-16 — Override Reduction Pass 3

**Refactored floating-toolbar `[docked]` input (eliminated 2 `::ng-deep` blocks):**

- Added early return in `toolbarStyles()` when `docked=true` — skips all inline positioning
- Changed `.docked` CSS class to use `position: relative` instead of `absolute`
- Removed 2 large `::ng-deep` positioning blocks from `docked-panel-container.component.scss` (toolbar-area + toolbar-area--fixed)
- Remaining 4 border-radius `::ng-deep` blocks annotated with TODO for future CSS custom property migration

**Added CSS custom properties to side-panel-header (eliminated 1 `::ng-deep` block):**

- Added `--panel-header-min-height`, `--panel-header-padding`, `--panel-header-gap`, `--panel-header-title-font-size` to `side-panel-header.component.scss`
- Replaced `::ng-deep .side-panel-header` block in `side-panel.component.scss` with CSS custom property overrides

**Replaced work-package-card `::ng-deep` with direct selector (eliminated 1 `::ng-deep` block):**

- `::ng-deep .card-progress` → `modus-wc-progress.card-progress` (Modus `custom-class` applies to host element, so direct selector works)
- Also removed redundant `::part(progress-bar)` fallback

### 2026-02-16 — Override Reduction Pass 4

**Removed dead chip status CSS (eliminated 1 `::ng-deep` block + ~55 lines dead code):**

- `project-details.component.scss` — removed `::ng-deep { modus-wc-chip { &.chip-complete, &.chip-in-review, ... } }` entirely. These CSS vars targeted `modus-wc-chip` elements that don't exist in the template — the component uses `<fabui-status-chip>` (a custom component with inline styles) instead.
- `settings.component.scss` — removed 5 dead chip status classes (`chip-complete`, `chip-in-progress`, `chip-in-review`, `chip-not-started`, `chip-on-hold`) that were never referenced in any HTML or TS file. Kept only `.chip-action` (used via `custom-class="chip-action"`) and `.chip-pill` (used for pill shape).

**Extracted DX DateBox theme into shared SCSS partial (~460 lines deduplicated):**

- Created `apps/fabui-design/src/styles/_dx-datebox-theme.scss` with two mixins:
  - `dx-datebox-modus-light` — light mode input, button, state styling
  - `dx-datebox-modus-dark` — dark mode overrides
- `create-project-wizard.component.scss` — replaced ~560 lines of inline DX DateBox CSS (light + dark) with `@include dx-datebox-modus-light` + `@include dx-datebox-modus-dark`
- `project-settings.component.scss` — replaced inline DX DateBox CSS with `@include dx-datebox-modus-light` (calendar popup styling owned globally in `_dx-calendar-overrides.scss`)
- Both files now import `_dx-datebox-theme.scss` via `@import 'dx-datebox-theme'`

**Analysis: DX DataGrid duplication identified for future extraction:**

- 5 files have DX DataGrid `::ng-deep` blocks: `project-details`, `projects`, `card`, `bom-grid`, `work-packages-table`
- 4 simpler grids share ~50-80 lines of common base styling (headers, rows, pager, borders)
- `bom-grid` is too specialized (~420 lines) to merge fully, but could use a base mixin
- Recommended for a future pass: create `_dx-datagrid-theme.scss` with a shared base mixin

### 2026-02-16 — Override Reduction Pass 5

**Converted chip `::ng-deep` to attribute selector (eliminated 1 `::ng-deep` block):**

- `settings.component.scss` — changed `::ng-deep { .chip-action { --modus-chip-*: ... } }` to `modus-wc-chip[custom-class="chip-action"] { --modus-chip-*: ... }`
- The `custom-class` attribute is reflected on the host element; CSS custom properties set on the host inherit through shadow DOM — no `::ng-deep` needed
- Removed dead `chip-pill` CSS block (class never applied in any HTML or TS file)

**Replaced docked-panel `::ng-deep` with CSS custom properties (eliminated 4 `::ng-deep` blocks):**

- Added 8 CSS custom properties to `floating-toolbar.component.scss` docked mode: `--toolbar-border-{top,bottom}-{left,right}-radius` and `--toolbar-border-{top,right,bottom,left}`
- Each docked position uses these vars with position-specific fallback values (e.g., 8px for rounded corners, 1px solid border for active sides)
- `docked-panel-container.component.scss` now sets these CSS vars on `:host(.position-*)` instead of using `::ng-deep` to pierce into the floating-toolbar's shadow
- Same pattern as the `side-panel-header` CSS custom property refactor in Pass 3

### 2026-02-16 — Documentation Audit

**Precision audit of all `::ng-deep` blocks:**

- Precisely counted every `::ng-deep` block across all SCSS files (38 total) and categorized each one
- Added collapsible block inventory to Metrics section with file:line references for each block
- Fixed DX theming original estimate from ~18 to ~9 (was overcounted; DX block count never changed, only contents were extracted to mixin)
- Renamed "Modus input labels" category to "Modus form control internals" for accuracy (includes input labels, text-input containers, padding, disabled backgrounds)
- Recounted form control internals from ~7 to 11 (includes additional wizard tag-input and settings DX-alignment blocks not previously counted)
- Updated `::part()` count from ~9 to 10, `:root` theme variables from ~11 to 10

**Expanded text-input override documentation:**

- Added 4 previously undocumented override types: input label color, input height alignment, input padding, tag-input margin/position
- Updated summary table to show 6 override types (was 2) with file/block counts
