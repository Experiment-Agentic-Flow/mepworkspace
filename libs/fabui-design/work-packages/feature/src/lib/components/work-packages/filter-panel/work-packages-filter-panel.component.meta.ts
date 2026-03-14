import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Work Packages Filter Panel',
  domain: 'work-packages',
  pattern: 'list-detail',
  intent: 'Inline filter panel for Work Packages with collapsible sections: status, project, workshop, work area, material, and tags',
  personas: ['Workshop Superintendent', 'Project Manager'],
  states: ['expanded', 'collapsed', 'filters-active', 'no-filters'],
  primaryAction: undefined,
  misuse: ['Do not use for viewer-specific model filtering — use FiltersTabComponent instead'],
  accessibility: [
    'Collapsible sections need aria-expanded',
    'Checkbox groups need accessible labels',
    'Clear all button needs descriptive label',
    'Close button needs aria-label'
  ],
  analytics: [
    'wp_filter_panel_opened',
    'wp_filter_panel_closed',
    'wp_filter_changed',
    'wp_filters_cleared'
  ],
  relatedScenarios: []
};
