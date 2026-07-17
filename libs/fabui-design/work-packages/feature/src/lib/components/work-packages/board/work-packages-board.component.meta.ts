import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Work Packages Board',
  domain: 'work-packages',
  pattern: 'board',
  intent:
    'Kanban-style board organizing Work Packages by work area with drag-and-drop, multi-select, and status management',
  personas: ['Workshop Superintendent', 'Project Manager'],
  states: ['populated', 'empty', 'dragging', 'multi-selected', 'sibling-highlighted'],
  primaryAction: undefined,
  misuse: ['Do not use standalone — this is a view mode within WorkPackagesComponent'],
  accessibility: [
    'Drag-and-drop must have keyboard alternative',
    'Column headers need landmark roles',
    'Card selection must support keyboard (Space/Enter, Ctrl, Shift)',
    'Drop zone must announce when item is dragged over',
  ],
  analytics: [
    'wp_board_viewed',
    'wp_board_card_moved',
    'wp_board_status_changed',
    'wp_board_split_requested',
    'wp_board_merge_requested',
  ],
  relatedScenarios: [],
};
