# ::ng-deep Modus Web Components Audit Summary

Audit date: February 2026. All `::ng-deep` blocks targeting Modus Web Components or their internal classes in `libs/fabui-design/` and `apps/fabui-design/` have been audited.

## Summary Table

| File                                     | Targets                                                                                         | Status          | Modus Feature to Eliminate                                                                    |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------- | --------------- | --------------------------------------------------------------------------------------------- |
| **create-project-wizard.component.scss** | `.modus-wc-text-input`, `.modus-wc-input-label`, `.modus-text-input-container`, `input` padding | upstream-needed | `::part(wrapper)`, `::part(label)`, `::part(input)` or `--modus-wc-input-padding-right` token |
| **project-settings.component.scss**      | `.modus-icons` font-family (3 blocks)                                                           | upstream-needed | Font-face loading or global @font-face for modus-icons                                        |
| **project-settings.component.scss**      | `.modus-wc-text-input` height, `input` padding-left                                             | upstream-needed | `::part(input)` or `--modus-wc-input-padding-left` token                                      |
| **project-settings.component.scss**      | `label` height, `input` padding                                                                 | upstream-needed | Same as above                                                                                 |
| **projects.component.scss**              | `modus-wc-checkbox` container/label                                                             | upstream-needed | `::part(container)`, `::part(label)` or custom-class on `.modus-wc-checkbox-container`        |
| **projects.component.scss**              | `label.modus-wc-input-bordered` dark mode background                                            | upstream-needed | `--modus-wc-input-background-color` or `::part(wrapper)`                                      |
| **projects-filter.component.scss**       | Same dark mode text-input                                                                       | upstream-needed | Same as above                                                                                 |
| **modal.component.scss**                 | `.modus-wc-modal-box` width/height                                                              | **recommended** | Uses Modus-recommended approach: custom-class + target .modus-wc-modal-box. No change needed. |
| **filter-date-section.component.scss**   | `.modus-date`, `.modus-date-input` width                                                        | upstream-needed | `::part(input)` or `--modus-wc-date-input-width` token                                        |
| **filter-range-section.component.scss**  | `.modus-number-input-button` hide, `input` text-align                                           | upstream-needed | `hide-buttons` attribute or `::part(button)`; `--modus-wc-input-text-align`                   |
| **side-panel.component.scss**            | `modus-wc-button.header-btn` compact styling (4 blocks)                                         | upstream-needed | `size="xs"` or compact variant; custom-class cannot style internal button                     |
| **bom-panel.component.scss**             | `span.modus-badge` layout                                                                       | upstream-needed | `::part(content)` or custom-class on span for layout                                          |
| **bom-panel.component.scss**             | `.modus-select-dropdown` z-index                                                                | upstream-needed | `--modus-wc-select-dropdown-z-index` token                                                    |
| **viewer-3d.component.scss**             | `.modus-side-panel` position/layout                                                             | upstream-needed | `layout-mode="inline"` or `position="relative"` option                                        |
| **card.component.scss**                  | `button.modus-wc-btn` dark mode                                                                 | upstream-needed | `variant="borderless"` dark mode support or `--modus-wc-button-bg` token                      |
| **fabui-layout.component.scss**          | `modus-wc-navbar .main-menu` hide                                                               | upstream-needed | `visibility.mainMenu` to hide dropdown only (keep hamburger) or slot-only mode                |
| **project-details.component.scss**       | `modus-wc-chip` custom colors                                                                   | upstream-needed | Verify `--chip-bg-color` etc as official Modus tokens; else `color` attribute or `::part`     |

## Excluded from Audit (Not Modus)

- **DevExtreme** (`.dx-datebox`, `.dx-datagrid`) — third-party, no Modus equivalent
- **FAB UI internal** (`.project-info-box`, `.sidebar-stats-grid`, `.detail-item`, `.side-panel-header`) — our own components
- **fab-viewer-3d-loading** — fab-3d-viewer component, not Modus

## Fixes Applied

- **modal.component.scss**: Added comment noting Modus-recommended approach (custom-class + .modus-wc-modal-box)
- All Modus-targeting blocks: Added `/* TODO(modus-upstream): ... */` with specific Modus feature needed

## Recommendations for Modus Team

1. **text-input**: Expose `::part(input)`, `::part(wrapper)`, `::part(label)` and/or CSS vars: `--modus-wc-input-padding-left`, `--modus-wc-input-padding-right`, `--modus-wc-input-background-color`
2. **number-input**: Add `hide-buttons` attribute; expose `::part(button)`; add `--modus-wc-input-text-align`
3. **date**: Expose `::part(input)` or `--modus-wc-date-input-width`
4. **checkbox**: Expose `::part(container)`, `::part(label)` or apply custom-class to internal container
5. **button**: Add `size="xs"` (or 2xs); improve dark mode for `variant="borderless"`
6. **badge**: Expose `::part(content)` or apply custom-class to inner span
7. **select**: Add `--modus-wc-select-dropdown-z-index` for fixed dropdowns
8. **navbar**: Add option to hide main-menu dropdown while keeping hamburger (for custom slot content)
9. **side-panel** (modus-wc-utility-panel): Add `layout-mode="inline"` or `position="relative"` for flex participation
10. **chip**: Document or add `--chip-bg-color`, `--chip-text-color`, `--chip-border-color` as themeable tokens
