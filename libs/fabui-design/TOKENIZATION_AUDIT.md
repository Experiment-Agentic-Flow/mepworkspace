# Fabui-design Tokenization Audit

Scope: `apps/fabui-design/src` and `libs/fabui-design`.

This inventory focuses on the primitives targeted by the tokenization plan:

- motion (`transition`/`animation` durations)
- shadow (`box-shadow`)
- structural primitives (`border-radius`, `z-index`)
- design literals (`#hex`, `rgb/rgba`, hardcoded size/font values)

## Summary (scan-based)

- Motion hardcodes are still present in many feature and shared component styles, especially in:
  - `viewer-3d`
  - `projects`
  - `work-packages`
  - shared panel/toolbar/card components
- Shadow usage is mixed:
  - many tokenized `var(--fab-shadow-*)` usages
  - recurring raw `rgba(...)` shadows in feature components
- Structural primitives are mixed:
  - `border-radius` is often tokenized, but many files still use numeric values
  - `z-index` has many numeric literals where `--fab-z-*` tokens are preferable
- Color literals (`#...`, `rgba(...)`) are widespread in feature styles and should be normalized to semantic tokens where practical.

## High-Leverage Targets

### Shared primitives (highest leverage)

- `libs/fabui-design/shared/feature/src/lib/components/custom-panels/side-panel/side-panel.component.scss`
- `libs/fabui-design/shared/feature/src/lib/components/custom-panels/floating-toolbar/floating-toolbar.component.scss`
- `libs/fabui-design/shared/feature/src/lib/components/custom-panels/static-toolbar/static-toolbar.component.scss`
- `libs/fabui-design/shared/feature/src/lib/components/card/card.component.scss`
- `libs/fabui-design/shared/feature/src/lib/components/custom-panels/docked-panel-container/docked-panel-container.component.scss`

### Feature hotspots

- `libs/fabui-design/projects/feature/src/lib/components/projects/projects.component.scss`
- `libs/fabui-design/projects/feature/src/lib/components/project-details/project-details.component.scss`
- `libs/fabui-design/projects/feature/src/lib/components/project-settings/project-settings.component.scss`
- `libs/fabui-design/viewer-3d/feature/src/lib/viewer-3d.component.scss`
- `libs/fabui-design/viewer-3d/feature/src/lib/components/model-panel/model-panel.component.scss`
- `libs/fabui-design/viewer-3d/feature/src/lib/components/model-panel/model-panel-content/model-panel-content.component.scss`
- `libs/fabui-design/work-packages/feature/src/lib/components/work-packages/table/work-packages-modus-table.component.scss`
- `libs/fabui-design/work-packages/feature/src/lib/components/work-packages/card/work-package-card.component.scss`
- `libs/fabui-design/work-packages/feature/src/lib/components/work-packages/board/work-packages-board.component.scss`

## Token Foundation Status

- Existing token foundation in:
  - `apps/fabui-design/src/styles/_global-variables.scss`
- Existing coverage is already strong for:
  - theme-aware colors
  - shadow families
  - spacing/radius/z-index scales
  - base motion duration/easing
- Remaining work is primarily adoption consistency in component styles.
