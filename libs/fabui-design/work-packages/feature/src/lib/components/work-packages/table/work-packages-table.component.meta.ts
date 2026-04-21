import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Work Packages Table',
  domain: 'work-packages',
  pattern: 'list-detail',
  intent: 'DevExtreme table view of Work Packages with status editing, pagination, selection, and inline status dropdowns',
  personas: ['Workshop Superintendent', 'Project Manager', 'Material Manager'],
  states: ['populated', 'empty', 'row-editing'],
  primaryAction: undefined,
  misuse: ['Do not use standalone — this is a view mode within WorkPackagesComponent'],
  accessibility: [
    'Table requires keyboard row navigation',
    'Status dropdown must be keyboard-operable',
    'Selection must support keyboard (Space/Enter)',
    'Pagination controls need accessible labels'
  ],
  analytics: [
    'wp_table_viewed',
    'wp_table_status_changed',
    'wp_table_page_changed',
    'wp_table_selection_changed'
  ],
  relatedScenarios: []
};
