import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Issues Section',
  domain: 'home',
  pattern: 'dashboard',
  intent: 'Display recent issues with priority, title, project, due date, and overdue highlighting',
  personas: ['Project Manager', 'Workshop Superintendent', 'Quality Control Inspector'],
  states: ['loading', 'populated', 'empty', 'has-overdue'],
  primaryAction: undefined,
  misuse: ['Do not use for issue creation or management — this is informational only'],
  accessibility: [
    'Priority icon must have accessible text label',
    'Overdue indicator must not rely on color alone',
    'Skeleton loading must announce loading state',
    'Empty state must be announced'
  ],
  analytics: [
    'home_issues_viewed',
    'home_issues_loaded'
  ],
  relatedScenarios: []
};
