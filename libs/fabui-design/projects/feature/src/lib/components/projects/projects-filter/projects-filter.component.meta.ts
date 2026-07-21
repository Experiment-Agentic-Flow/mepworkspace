import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Projects Filter Toolbar',
  domain: 'projects',
  pattern: 'list-detail',
  intent:
    'Toolbar filter bar for projects list with search, dropdown filters, view mode toggle, sort, and filter panel trigger',
  personas: ['Project Manager', 'Workshop Superintendent'],
  states: ['no-filters', 'filtered', 'search-active', 'view-grid', 'view-list', 'view-table'],
  primaryAction: undefined,
  misuse: ['Do not use for advanced multi-select filtering — trigger ProjectsFilterPanelComponent for that'],
  accessibility: [
    'Search input needs aria-label',
    'Dropdown filters need accessible labels',
    'View mode toggle needs aria-label per option',
    'Sort selector needs accessible label',
    'Filter panel trigger button needs aria-label with active filter count',
  ],
  analytics: [
    'projects_searched',
    'projects_filter_dropdown_changed',
    'projects_view_mode_changed',
    'projects_sorted',
    'projects_filter_panel_triggered',
  ],
  relatedScenarios: ['PROJECTS_FILTER_PANEL_WORKFLOW_EXTRACTION.md'],
};
