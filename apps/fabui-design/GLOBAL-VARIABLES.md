# FAB UI Global Variables Reference

Complete reference for all CSS custom properties defined in `src/styles/_global-variables.scss`.

## Surface Variables

Use for backgrounds of containers, cards, panels, pages.

| Variable                        | Light Value | Dark Value | Use Case                       |
| ------------------------------- | ----------- | ---------- | ------------------------------ |
| `--fab-color-surface-page`      | `#f9fafb`   | `#171c1e`  | Main page background           |
| `--fab-color-surface-primary`   | `#ffffff`   | `#252a2e`  | Cards, panels, modals, inputs  |
| `--fab-color-surface-secondary` | `#f1f1f6`   | `#353a40`  | Hover states, secondary areas  |
| `--fab-color-surface-tertiary`  | `#e0e1e9`   | `#464b52`  | Disabled backgrounds, dividers |

## Text Variables

Use for typography and icon colors.

| Variable                     | Light Value | Dark Value | Use Case                       |
| ---------------------------- | ----------- | ---------- | ------------------------------ |
| `--fab-color-text-primary`   | `#171c1e`   | `#f1f1f6`  | Headings, primary text         |
| `--fab-color-text-secondary` | `#6a6e79`   | `#b7b9c3`  | Labels, descriptions, captions |
| `--fab-color-text-tertiary`  | `#90939f`   | `#90939f`  | Placeholders, hints            |
| `--fab-color-text-disabled`  | `#b7b9c3`   | `#6a6e79`  | Disabled text                  |
| `--fab-color-text-inverse`   | `#ffffff`   | `#171c1e`  | Text on colored backgrounds    |

## Border Variables

Use for borders, dividers, separators.

| Variable                     | Light Value | Dark Value | Use Case                  |
| ---------------------------- | ----------- | ---------- | ------------------------- |
| `--fab-color-border-default` | `#e0e1e9`   | `#464b52`  | Standard borders          |
| `--fab-color-border-strong`  | `#b7b9c3`   | `#6a6e79`  | Input borders, emphasized |
| `--fab-color-border-subtle`  | `#f1f1f6`   | `#353a40`  | Section separators        |

## Interactive Variables

Use for buttons, links, and interactive elements.

| Variable                          | Light Value | Dark Value                 | Use Case                         |
| --------------------------------- | ----------- | -------------------------- | -------------------------------- |
| `--fab-color-interactive-primary` | `#0063a3`   | `#4da6ff`                  | Primary actions, links           |
| `--fab-color-interactive-hover`   | `#004f83`   | `#7abfff`                  | Hover state                      |
| `--fab-color-interactive-active`  | `#0e416c`   | `#2196f3`                  | Active/pressed state             |
| `--fab-color-interactive-pale`    | `#dcedf9`   | `rgba(77, 166, 255, 0.15)` | Selection highlights, hover rows |

## Status Variables

Use for alerts, validation, notifications.

| Variable                        | Light Value | Dark Value                 | Use Case            |
| ------------------------------- | ----------- | -------------------------- | ------------------- |
| `--fab-color-status-error`      | `#da212c`   | `#e86363`                  | Error text/icons    |
| `--fab-color-status-error-bg`   | `#fbd4d7`   | `rgba(218, 33, 44, 0.15)`  | Error backgrounds   |
| `--fab-color-status-success`    | `#1e8a44`   | `#4ea646`                  | Success text/icons  |
| `--fab-color-status-success-bg` | `#e0eccf`   | `rgba(30, 138, 68, 0.15)`  | Success backgrounds |
| `--fab-color-status-warning`    | `#fbad26`   | `#fec157`                  | Warning text/icons  |
| `--fab-color-status-warning-bg` | `#fff5e4`   | `rgba(251, 173, 38, 0.15)` | Warning backgrounds |
| `--fab-color-status-info`       | `#0063a3`   | `#4da6ff`                  | Info text/icons     |
| `--fab-color-status-info-bg`    | `#dcedf9`   | `rgba(0, 99, 163, 0.15)`   | Info backgrounds    |

## Warning Banner Variables

Use for inline warning messages and banners.

| Variable                   | Light Value | Dark Value                 | Use Case          |
| -------------------------- | ----------- | -------------------------- | ----------------- |
| `--fab-warning-background` | `#fff4e5`   | `rgba(232, 119, 34, 0.15)` | Banner background |
| `--fab-warning-border`     | `#f5a623`   | `#e87722`                  | Banner border     |
| `--fab-warning-text`       | `#252a2e`   | `#f1f1f6`                  | Banner text       |
| `--fab-warning-icon`       | `#f5a623`   | `#e87722`                  | Banner icon       |

## Shadow Variables

Use for elevation and depth. Shadows are automatically stronger in dark mode.

| Variable                      | Light Value                      | Dark Value                       | Use Case                   |
| ----------------------------- | -------------------------------- | -------------------------------- | -------------------------- |
| `--fab-shadow-sm`             | `0 1px 3px rgba(0,0,0,0.1)`      | `0 1px 3px rgba(0,0,0,0.3)`      | Subtle elevation           |
| `--fab-shadow-md`             | `0 4px 6px -1px rgba(0,0,0,0.1)` | `0 4px 6px -1px rgba(0,0,0,0.4)` | Medium elevation           |
| `--fab-shadow-lg`             | `0 4px 12px rgba(0,0,0,0.15)`    | `0 4px 12px rgba(0,0,0,0.5)`     | Large elevation            |
| `--fab-shadow-xl`             | `0 8px 32px rgba(0,0,0,0.24)`    | `0 8px 32px rgba(0,0,0,0.6)`     | Extra large elevation      |
| `--fab-shadow-card`           | `0 1px 3px rgba(0,0,0,0.1)`      | `0 1px 3px rgba(0,0,0,0.3)`      | Card default               |
| `--fab-shadow-card-hover`     | `0 4px 12px rgba(0,0,0,0.15)`    | `0 4px 12px rgba(0,0,0,0.5)`     | Card hover state           |
| `--fab-shadow-panel-floating` | `0 8px 24px rgba(0,0,0,0.15)`    | `0 8px 24px rgba(0,0,0,0.3)`     | Floating panels            |
| `--fab-shadow-panel-docked`   | `0 0 4px rgba(0,0,0,0.08)`       | `0 0 4px rgba(0,0,0,0.15)`       | Docked panels              |
| `--fab-shadow-navbar`         | `0 1px 4px rgba(0,0,0,0.08)`     | `0 1px 4px rgba(0,0,0,0.2)`      | Top navigation bar         |
| `--fab-shadow-overlay`        | `rgba(37,41,51,0.7)`             | `rgba(0,0,0,0.8)`                | Modal overlays (raw color) |

## Overlay Variables

| Variable                 | Light Value       | Dark Value        | Use Case              |
| ------------------------ | ----------------- | ----------------- | --------------------- |
| `--fab-overlay-backdrop` | `rgba(0,0,0,0.5)` | `rgba(0,0,0,0.7)` | Modal/sheet backdrops |

## Navigation Variables

| Variable                     | Light Value | Dark Value | Use Case                     |
| ---------------------------- | ----------- | ---------- | ---------------------------- |
| `--fab-color-nav-bg`         | `#ffffff`   | `#171c1e`  | Navigation background        |
| `--modus-side-navigation-bg` | `#ffffff`   | `#171c1e`  | Side nav (Modus WC override) |

---

## Structural Constants

These do **not** change between light/dark mode. They standardize layout dimensions, z-index layers, and border-radius values used across many components.

### Layout Dimensions

| Variable                        | Value   | Use Case                                                       |
| ------------------------------- | ------- | -------------------------------------------------------------- |
| `--fab-navbar-height`           | `56px`  | Top navbar height — use in `top:`, `height: calc(100vh - ...)` |
| `--fab-sidenav-width`           | `256px` | Side navigation expanded width                                 |
| `--fab-sidenav-collapsed-width` | `4rem`  | Side navigation collapsed width                                |

### Z-Index Layers

Named layering system. Values below 999 are component-local stacking and do NOT need variables.

| Variable               | Value  | Use Case                          |
| ---------------------- | ------ | --------------------------------- |
| `--fab-z-sidenav`      | `999`  | Side navigation                   |
| `--fab-z-overlay`      | `1000` | Backdrop overlays, dropdown menus |
| `--fab-z-panel`        | `1001` | Side panels, docked panels        |
| `--fab-z-navbar`       | `1002` | Top navbar, toolbar area          |
| `--fab-z-fixed-header` | `1005` | Sticky page headers               |
| `--fab-z-backdrop`     | `1049` | Sheet/modal backdrops             |
| `--fab-z-sheet`        | `1060` | Bottom sheet panels               |
| `--fab-z-fab`          | `1061` | Floating action buttons           |
| `--fab-z-modal`        | `9999` | Modals, wizards                   |

### Border Radius Scale

| Variable            | Value            | Use Case                               |
| ------------------- | ---------------- | -------------------------------------- |
| `--fab-radius-sm`   | `0.25rem` (4px)  | Small elements, chips, tags            |
| `--fab-radius-md`   | `0.375rem` (6px) | Inputs, standard cards (Modus default) |
| `--fab-radius-lg`   | `0.5rem` (8px)   | Panels, larger cards                   |
| `--fab-radius-xl`   | `0.75rem` (12px) | Modals, large containers               |
| `--fab-radius-full` | `9999px`         | Pills, fully rounded                   |

### Spacing Scale (Reference Only)

These are **not** CSS variables — raw `rem` values are already readable in CSS. Use these consistently, but don't wrap them in `var()`:

| Size        | Value            | Use Case                    |
| ----------- | ---------------- | --------------------------- |
| Tight       | `0.25rem` (4px)  | Gaps within compact groups  |
| Compact     | `0.5rem` (8px)   | Chip padding, tight layouts |
| Default gap | `0.75rem` (12px) | Standard gap between items  |
| Standard    | `1rem` (16px)    | Standard padding, margins   |
| Section     | `1.5rem` (24px)  | Section spacing             |
| Page        | `2rem` (32px)    | Page-level padding          |
