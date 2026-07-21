import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'BOM Grid',
  domain: 'viewer-3d',
  pattern: 'list-detail',
  intent:
    'DevExtreme data grid for BOM items with search, filtering, grouping, column chooser, selection, and CSV/Excel export',
  personas: ['VDC Coordinator', 'Material Manager', 'Project Manager'],
  states: ['loading', 'populated', 'empty', 'filtered', 'grouped', 'selected', 'toolbar-collapsed'],
  primaryAction: undefined,
  misuse: ['Do not use standalone — wrap in BomPanelComponent for viewer sync and detach support'],
  accessibility: [
    'Grid requires keyboard row navigation',
    'Column chooser must be keyboard-operable',
    'Group expand/collapse needs keyboard support',
    'Auto-select toggle needs descriptive label',
    'Export buttons need aria-labels',
  ],
  analytics: [
    'bom_grid_searched',
    'bom_grid_filtered',
    'bom_grid_grouped',
    'bom_grid_items_selected',
    'bom_grid_exported_csv',
    'bom_grid_exported_excel',
    'bom_grid_create_assembly',
    'bom_grid_create_wp',
  ],
  relatedScenarios: ['BOM_WORKFLOW_EXTRACTION.md'],
};
