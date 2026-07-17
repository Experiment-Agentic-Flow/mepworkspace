import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Work Packages',
  domain: 'work-packages',
  pattern: 'list-detail',
  intent:
    'Manage work packages via table and board views with filtering, search, selection, bulk actions, and release to shop',
  personas: ['Workshop Superintendent', 'Project Manager', 'Material Manager'],
  states: [
    'loading',
    'loading-more',
    'empty',
    'populated',
    'filtered',
    'selected',
    'view-table',
    'view-board',
    'release-modal',
    'create-panel',
  ],
  primaryAction: 'New Work Package',
  misuse: ['Do not use for viewing a single work package detail — use FocusComponent for drill-down'],
  accessibility: [
    'Table requires keyboard row navigation and selection',
    'Board columns need landmark roles',
    'Drag-and-drop must have keyboard alternative',
    'Bulk action toolbar needs aria-live region',
    'Filter panel trigger must be keyboard-accessible',
  ],
  analytics: [
    'work_packages_viewed',
    'work_package_created',
    'work_package_released',
    'work_packages_filtered',
    'work_packages_view_mode_changed',
    'work_package_status_changed',
    'work_packages_bulk_action',
  ],
  relatedScenarios: [],
};
