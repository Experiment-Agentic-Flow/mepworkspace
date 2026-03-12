# FABUI Design Hardcoding Inventory

This inventory captures current high-noise hardcoding hotspots and the intended normalization targets.
It is used as the implementation tracker for consistency cleanup.

## SCSS/CSS Hotspots

| Area             | File                                                                                                     | Issue Pattern                                                         | Owner Scope      |
| ---------------- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ---------------- |
| Viewer BOM Grid  | `libs/fabui-design/viewer-3d/feature/src/lib/components/bom-panel/bom-grid/bom-grid.component.scss`      | Repeated `rgba(...)`, fixed px sizing, many `!important` overrides    | viewer-3d        |
| Projects Page    | `libs/fabui-design/projects/feature/src/lib/components/projects/projects.component.scss`                 | Hardcoded color/shadow literals, repeated breakpoints, one-off sizing | projects         |
| Project Details  | `libs/fabui-design/projects/feature/src/lib/components/project-details/project-details.component.scss`   | Repeated hardcoded surface/spacing/typography values                  | projects         |
| Project Settings | `libs/fabui-design/projects/feature/src/lib/components/project-settings/project-settings.component.scss` | Hardcoded local layout values and fallback colors                     | projects         |
| Global Overrides | `apps/fabui-design/src/styles.scss`                                                                      | Global one-offs for icon sizing and overrides                         | app-shell/styles |

## Template Inline Style Hotspots

| Area                  | File                                                                                                       | Issue Pattern                                                                 | Owner Scope    |
| --------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | -------------- |
| UI Components Demo    | `libs/fabui-design/shared/feature/src/lib/components/ui-components-demo/ui-components-demo.component.html` | Heavy inline layout styles (`display:flex`, `gap`, ad-hoc spacing/font/color) | shared-feature |
| Projects Details View | `libs/fabui-design/projects/feature/src/lib/components/project-details/project-details.component.html`     | Repeated icon/label inline style tuples                                       | projects       |
| Projects List View    | `libs/fabui-design/projects/feature/src/lib/components/projects/projects.component.html`                   | Ad-hoc container flex/padding/border inline definitions                       | projects       |

## TypeScript Magic Constant Hotspots

| Area                 | File                                                                                                                                                                                                                        | Issue Pattern                                                                      | Owner Scope |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ----------- |
| 3D Viewer Runtime    | `libs/fabui-design/viewer-3d/feature/src/lib/viewer-3d.component.ts`                                                                                                                                                        | Polling intervals, max wait timings, feature flag key, storage key string literals | viewer-3d   |
| BOM Grid Runtime     | `libs/fabui-design/viewer-3d/feature/src/lib/components/bom-panel/bom-grid/bom-grid.component.ts`                                                                                                                           | Local storage key string and repeated UI delay constants                           | viewer-3d   |
| Projects View Mode   | `libs/fabui-design/projects/feature/src/lib/components/projects/projects.component.ts`                                                                                                                                      | View mode storage key literal                                                      | projects    |
| Settings Preferences | `libs/fabui-design/settings/feature/src/lib/settings.component.ts`                                                                                                                                                          | Viewer/mock mode storage key literals                                              | settings    |
| Contacts Persistence | `libs/fabui-design/projects/feature/src/lib/components/project-settings/project-settings.component.ts` and `libs/fabui-design/projects/feature/src/lib/components/create-project-wizard/create-project-wizard.component.ts` | Saved contacts storage key literal                                                 | projects    |

## Shared Source-of-Truth Targets

- Theme tokens: `apps/fabui-design/src/styles/_global-variables.scss`
- Shared mixins: `apps/fabui-design/src/styles/_mixins.scss`
- Shared TS constants: `libs/fabui-design/shared/util/src/lib/constants/*`

## Rules for Residual Exceptions

- DevExtreme/3rd-party style overrides may retain `!important` where vendor specificity cannot be avoided.
- Inline style bindings remain acceptable only for truly dynamic values (`[style.width.%]`, user-provided color values, runtime CSS variables).
- Any residual one-off must include a short rationale comment near the code path.
