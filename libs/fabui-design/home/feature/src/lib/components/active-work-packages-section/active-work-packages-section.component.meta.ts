import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Active Work Packages Section',
  domain: 'home',
  pattern: 'dashboard',
  intent: 'List active Work Packages with project color, ID, name, need-by date, status badge, and overdue highlighting',
  personas: ['Workshop Superintendent', 'Project Manager'],
  states: ['populated', 'empty', 'has-overdue'],
  primaryAction: 'View All',
  misuse: ['Do not use for full WP management — use WorkPackagesComponent for that'],
  accessibility: [
    'List items need accessible names including WP ID and name',
    'Overdue indicator must be announced (not color-only)',
    'Status badges need accessible text',
    'Project color tooltip must be keyboard-accessible'
  ],
  analytics: [
    'home_active_wps_viewed',
    'home_view_all_wps_clicked'
  ],
  relatedScenarios: []
};
