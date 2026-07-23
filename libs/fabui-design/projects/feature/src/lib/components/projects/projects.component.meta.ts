import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Projects List',
  domain: 'projects',
  pattern: 'list-detail',
  intent: 'Browse, filter, sort, and manage fabrication projects across grid, list, and table views',
  personas: ['Project Manager', 'VDC Coordinator', 'Workshop Superintendent'],
  states: ['loading', 'empty', 'populated', 'filtered', 'archived-visible', 'skeleton'],
  primaryAction: 'New Project',
  misuse: ['Do not use for single-project detail views — use ProjectDetailsComponent instead'],
  accessibility: [
    'Grid/table requires keyboard navigation for row selection',
    'View mode toggle needs aria-label',
    'Search input needs aria-label',
    'Filter panel trigger must be keyboard-accessible',
  ],
  analytics: [
    'projects_list_viewed',
    'project_created',
    'project_card_clicked',
    'projects_filtered',
    'projects_view_mode_changed',
    'projects_sorted',
  ],
  relatedScenarios: ['PROJECTS_FILTER_PANEL_WORKFLOW_EXTRACTION.md'],
};
