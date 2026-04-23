import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Active Projects Section',
  domain: 'home',
  pattern: 'dashboard',
  intent: 'Display active projects with progress bars, completion percentages, and navigation to project details or all projects',
  personas: ['Project Manager', 'Workshop Superintendent'],
  states: ['populated', 'empty'],
  primaryAction: 'View All',
  misuse: ['Do not use for full project management — use ProjectsComponent for that'],
  accessibility: [
    'Project cards must be keyboard-navigable',
    'Progress bars need aria-valuenow/min/max',
    'Empty state message must be announced'
  ],
  analytics: [
    'home_active_projects_viewed',
    'home_project_card_clicked',
    'home_all_projects_clicked'
  ],
  relatedScenarios: []
};
