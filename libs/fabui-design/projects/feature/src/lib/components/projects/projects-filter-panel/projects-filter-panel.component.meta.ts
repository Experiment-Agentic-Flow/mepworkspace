import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Projects Filter Panel',
  domain: 'projects',
  pattern: 'list-detail',
  intent: 'Side panel with checkbox filters for projects: status, priority, project type, building type, shop, company, contractors, and managers',
  personas: ['Project Manager', 'Workshop Superintendent'],
  states: ['open', 'closed', 'filters-active', 'no-filters'],
  primaryAction: undefined,
  misuse: ['Do not use for inline toolbar filtering — use ProjectsFilterComponent for toolbar filters'],
  accessibility: [
    'Checkbox groups need fieldset/legend semantics',
    'Panel close button needs descriptive label',
    'Filter sections must be expandable via keyboard'
  ],
  analytics: [
    'projects_filter_panel_opened',
    'projects_filter_panel_closed',
    'projects_filter_changed'
  ],
  relatedScenarios: ['PROJECTS_FILTER_PANEL_WORKFLOW_EXTRACTION.md']
};
