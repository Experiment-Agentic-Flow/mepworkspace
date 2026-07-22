import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Filters Tab',
  domain: 'viewer-3d',
  pattern: 'viewer-with-panels',
  intent: 'Multi-criteria filter panel for 3D model and BOM data with cascading filters and batch apply',
  personas: ['VDC Coordinator', 'Project Manager', 'Material Manager'],
  states: ['no-filters', 'pending-changes', 'filters-applied', 'search-filtered'],
  primaryAction: 'Apply Filters',
  misuse: ['Do not use outside Model Panel — this is a tab within ModelPanelComponent'],
  accessibility: [
    'Filter sections must be expandable/collapsible via keyboard',
    'Select all/deselect all per section needs accessible label',
    'Applied filter chips must be removable via keyboard',
    'Apply/Cancel buttons must indicate pending state',
  ],
  analytics: [
    'filters_tab_viewed',
    'filters_applied',
    'filters_cleared',
    'filter_chip_removed',
    'filter_section_searched',
  ],
  relatedScenarios: ['VIEWER_3D_FILTER_PANEL_WORKFLOW_EXTRACTION.md'],
};
