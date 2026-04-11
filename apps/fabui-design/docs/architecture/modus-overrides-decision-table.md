# Modus 2.0 Override Decision Table

This is the execution-focused companion to `modus-overrides-overview.md`.
It answers: where overrides are used, why, and whether they can be removed now.

## Legend

- **Decision**:
  - `Keep` = required currently
  - `Simplify` = required outcome, but implementation should be reduced
  - `Remove` = safe to remove now
- **Blocker**:
  - `Upstream` = missing Modus part/token/attribute
  - `Local` = internal cleanup/refactor only
  - `Product` = intentional behavior divergence

## Component Decisions

| Component                              | Key file(s)                                                                                                             | Why override exists                                              | Current technique(s)                 | Decision | Remove now? | Blocker            | Priority | Next action                                                                                 |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------ | -------- | ----------- | ------------------ | -------- | ------------------------------------------------------------------------------------------- |
| `modus-wc-navbar`                      | `apps/fabui-design/src/styles.scss`, `apps/fabui-design/src/app/layout/fabui-layout.component.scss`                     | Hide built-in menu/logo and enforce app shell look               | Tag selectors, one `::ng-deep`       | Keep     | No          | Product + Upstream | High     | Keep behavior; drop `::ng-deep` if navbar exposes `show-menu/show-logo` controls.           |
| `modus-wc-side-navigation`             | `apps/fabui-design/src/styles.scss`, `apps/fabui-design/src/app/layout/fabui-layout.component.scss`                     | Push/overlay layout behavior and nav visual consistency          | Tag selectors, vars                  | Keep     | No          | Product            | Medium   | Keep as layout contract; prefer future official layout mode if available.                   |
| `modus-wc-text-input`                  | `libs/.../create-project-wizard.component.scss`, `libs/.../projects.component.scss`, `libs/.../settings.component.scss` | Tag input padding, label color, height alignment with DX datebox | `::ng-deep`                          | Simplify | Partial     | Upstream           | High     | Keep only required blocks; remove context-specific hacks when `::part(input)`/tokens exist. |
| `modus-wc-autocomplete`                | `libs/.../projects.component.scss`                                                                                      | Label/dark mode and dropdown visual alignment                    | `::ng-deep`                          | Simplify | Partial     | Upstream           | High     | Reduce style depth; migrate to parts/tokens when exposed.                                   |
| `modus-wc-select`                      | `libs/.../settings.component.scss`, `libs/.../bom-grid.component.scss`, `libs/.../bom-panel.component.scss`             | Width control and dropdown stacking above overlays               | `::ng-deep`                          | Keep     | No          | Upstream           | High     | Keep minimal rules; target replacement with select width part + z-index token.              |
| `modus-wc-tabs`                        | `libs/.../model-panel.component.scss`, `libs/.../model-panel-content.component.scss`                                    | Equal-width tabs and truncation behavior                         | `::ng-deep` + host selectors         | Keep     | No          | Upstream           | High     | Keep until equal-width/part controls are available.                                         |
| `modus-wc-side-panel`                  | `libs/.../viewer-3d.component.scss`                                                                                     | Inline layout participation in flex context                      | `::ng-deep`                          | Keep     | No          | Upstream           | High     | Keep single override block; remove when panel supports inline layout mode.                  |
| `modus-wc-number-input`                | `libs/.../filter-range-section.component.scss`                                                                          | Hide steppers for filter UX and align text behavior              | `::ng-deep`                          | Keep     | No          | Upstream           | Medium   | Keep until number-input supports hide-buttons/text alignment options.                       |
| `modus-wc-date`                        | `libs/.../filter-date-section.component.scss`                                                                           | Internal full-width behavior                                     | `::ng-deep`                          | Keep     | No          | Upstream           | Medium   | Keep minimal width fix; remove when date exposes part/token for input width.                |
| `modus-wc-modal`                       | `libs/.../modal.component.scss`                                                                                         | Custom modal sizing envelope for app dialogs                     | `::ng-deep` on modal box             | Keep     | No          | Upstream           | Medium   | Keep with custom-class scope; migrate to modal sizing tokens when available.                |
| `modus-wc-badge`                       | `libs/.../bom-panel.component.scss`                                                                                     | Icon/text alignment in badge content                             | `::ng-deep`                          | Keep     | No          | Upstream           | Medium   | Keep narrowly scoped rule; remove once badge content part exists.                           |
| `modus-wc-checkbox` / `modus-wc-radio` | `apps/fabui-design/src/styles/_modal-form-alignment.scss`, filter panel SCSS files                                      | Label typography and spacing                                     | `::part(label)`                      | Keep     | N/A         | None               | Low      | This is already the preferred stable technique; retain.                                     |
| `modus-wc-collapse`                    | `apps/fabui-design/src/styles.scss`                                                                                     | App-wide layout default (`width`, `display`, margin reset)       | Global tag selector                  | Keep     | No          | Product            | Low      | Keep globally to avoid per-component duplication.                                           |
| `modus-wc-chip`                        | `libs/.../settings.component.scss`                                                                                      | Action chip visual tuning via host-level vars                    | `[custom-class]` selector + CSS vars | Keep     | N/A         | None               | Low      | Already stable (no `::ng-deep`); retain as-is.                                              |
| `modus-wc-progress`                    | `libs/.../work-package-card.component.scss`                                                                             | Card-specific progress styling                                   | Direct host selector                 | Keep     | N/A         | None               | Low      | Already stable and scoped; retain.                                                          |

## Global Shared Overrides

| Area                    | File(s)                                                    | Decision           | Why                                                                      |
| ----------------------- | ---------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------ |
| Datebox field theming   | `apps/fabui-design/src/styles/_dx-datebox-theme.scss`      | Simplify (ongoing) | Required for DX/Modus parity; keep tight scope and avoid blanket resets. |
| Calendar popup styling  | `apps/fabui-design/src/styles/_dx-calendar-overrides.scss` | Keep               | Single global owner for popup behavior.                                  |
| Modal form alignment    | `apps/fabui-design/src/styles/_modal-form-alignment.scss`  | Keep + simplify    | Keep only modal-specific alignment and `::part(label)` behavior.         |
| App-wide Modus defaults | `apps/fabui-design/src/styles.scss`                        | Keep               | Prevent repeated per-component layout overrides.                         |

## Safe-Now Reduction Backlog

1. Remove comment-only or duplicated `::ng-deep` scaffolding where no functional selector remains.
2. Consolidate repeated text-input `::ng-deep` patterns in `create-project-wizard` and `settings` into one shared scoped mixin.
3. Tighten select z-index override to the smallest valid scope (panel/modal contexts only).
4. Convert any remaining host-level layout overrides from fragile deep selectors to stable host selectors or CSS vars where possible.

## Upstream-Dependency Backlog

1. Text input parts/tokens (`::part(input)`, padding and height tokens).
2. Select width part and dropdown z-index token.
3. Tabs equal-width API/parts.
4. Side panel inline layout mode.
5. Number input hide-buttons API.
6. Date input width part/token.
7. Modal sizing tokens.
8. Badge content part.
