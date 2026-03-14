import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Dashboard Metrics',
  domain: 'home',
  pattern: 'dashboard',
  intent: 'Display four key Work Package metric cards (Due This Week, On Hold, Overdue, Not Released) as clickable navigation shortcuts',
  personas: ['Project Manager', 'Workshop Superintendent'],
  states: ['populated', 'zero-values'],
  primaryAction: undefined,
  misuse: ['Do not use outside HomeDashboardComponent — metrics depend on DashboardService data'],
  accessibility: [
    'Metric cards must be keyboard-navigable',
    'Each card must announce its label and value',
    'Cards must have role="button" or be actual buttons for click handling'
  ],
  analytics: [
    'dashboard_metric_clicked',
    'dashboard_metrics_viewed'
  ],
  relatedScenarios: []
};
