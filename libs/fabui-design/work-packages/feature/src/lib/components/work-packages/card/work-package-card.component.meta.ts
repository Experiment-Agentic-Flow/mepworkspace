import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Work Package Card',
  domain: 'work-packages',
  pattern: 'board',
  intent:
    'Board card for a Work Package showing status, progress, materials, work areas, tags, due date with selection, status change, split, and merge',
  personas: ['Workshop Superintendent', 'Project Manager'],
  states: ['default', 'selected', 'sibling-highlighted', 'status-dropdown-open'],
  primaryAction: undefined,
  misuse: ['Do not use outside WorkPackagesBoardComponent — card relies on board context for selection and drag'],
  accessibility: [
    'Card must be keyboard-selectable (Space/Enter)',
    'Multi-select must support Ctrl+Click and Shift+Click via keyboard',
    'Status dropdown must be keyboard-operable',
    'Multi-workshop badge needs descriptive tooltip',
    'Progress indicator needs aria-valuenow',
  ],
  analytics: [
    'wp_card_clicked',
    'wp_card_selected',
    'wp_card_status_changed',
    'wp_card_split_requested',
    'wp_card_merge_requested',
  ],
  relatedScenarios: [],
};
