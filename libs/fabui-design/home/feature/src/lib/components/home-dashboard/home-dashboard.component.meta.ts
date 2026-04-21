import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Home Dashboard',
  domain: 'home',
  pattern: 'dashboard',
  intent: 'Display greeting, key metrics, active projects, active work packages, and issues as a navigation hub',
  personas: ['Project Manager', 'Workshop Superintendent', 'Material Manager'],
  states: ['loading', 'populated', 'empty-projects', 'empty-work-packages'],
  primaryAction: undefined,
  misuse: ['Do not use for project-specific dashboards — use ProjectDashboardComponent instead'],
  accessibility: [
    'Metric cards must be keyboard-navigable and announce their values',
    'Section headings must use proper heading levels',
    'Loading skeleton must announce loading state'
  ],
  analytics: [
    'home_dashboard_viewed',
    'home_metric_clicked',
    'home_project_clicked',
    'home_work_package_clicked'
  ],
  relatedScenarios: []
};
