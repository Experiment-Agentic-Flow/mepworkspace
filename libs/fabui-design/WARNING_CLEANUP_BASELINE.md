# Fabui-design Warning Baseline

Captured from `npx nx build fabui-design` on 2026-02-19.

## Angular Compiler Warnings

- `NG8113` unused standalone imports across `libs/fabui-design/**` components.
- `TypeScript target/useDefineForClassFields` informational warning from Angular CLI defaults.

### NG8113 files observed

- `libs/fabui-design/projects/feature/src/lib/components/create-project-wizard/create-project-wizard.component.ts`
- `libs/fabui-design/projects/feature/src/lib/components/create-project-wizard/steps/step3-tags.component.ts`
- `libs/fabui-design/projects/feature/src/lib/components/project-details/project-details.component.ts`
- `libs/fabui-design/projects/feature/src/lib/components/project-settings/project-settings.component.ts`
- `libs/fabui-design/projects/feature/src/lib/components/project-settings/sections/tags-section/tags-section.component.ts`
- `libs/fabui-design/projects/feature/src/lib/components/projects/projects-filter/projects-filter.component.ts`
- `libs/fabui-design/projects/feature/src/lib/components/projects/projects-toolbar-panel/projects-toolbar-panel.component.ts`
- `libs/fabui-design/projects/feature/src/lib/components/projects/projects.component.ts`
- `libs/fabui-design/settings/feature/src/lib/settings.component.ts`
- `libs/fabui-design/shared/feature/src/lib/components/custom-panels/floating-toolbar/floating-toolbar.component.ts`
- `libs/fabui-design/shared/feature/src/lib/components/filter-panel/filter-panel.component.ts`
- `libs/fabui-design/shared/feature/src/lib/components/mini-sidenav/mini-sidenav.component.ts`
- `libs/fabui-design/viewer-3d/feature/src/lib/components/bom-panel/bom-grid/bom-grid.component.ts`
- `libs/fabui-design/viewer-3d/feature/src/lib/components/model-panel/assemblies-tab/assemblies-tab.component.ts`
- `libs/fabui-design/viewer-3d/feature/src/lib/components/model-panel/assemblies-tab/components/assembly-list/assembly-list.component.ts`
- `libs/fabui-design/viewer-3d/feature/src/lib/components/model-panel/model-panel-content/model-panel-content.component.ts`
- `libs/fabui-design/viewer-3d/feature/src/lib/components/model-panel/work-packages-tab/components/work-package-list-item/work-package-list-item.component.ts`
- `libs/fabui-design/viewer-3d/feature/src/lib/components/model-panel/work-packages-tab/components/work-package-list/work-package-list.component.ts`
- `libs/fabui-design/work-packages/feature/src/lib/components/work-packages/board/work-packages-board.component.ts`

## CommonJS Optimization Bailout Warnings

- `lodash` via `libs/shared/legacy/utils-common/src/lib/services/grid-row-manager/grid-row-manager.service.ts`
- `guid-typescript` via `libs/shared/legacy/utils-common/src/lib/services/grid-row-manager/new-row.model.ts`
- `mousetrap` via `angular2-hotkeys`
- `devexpress-diagram` via `devextreme`
- `devextreme-quill` via `devextreme`
- `jszip` via `devextreme`
- `devexpress-gantt` via `devextreme`
