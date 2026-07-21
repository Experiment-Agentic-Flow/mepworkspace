import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Work Packages Tab',
  domain: 'viewer-3d',
  pattern: 'viewer-with-panels',
  intent: 'Create and edit Work Packages from 3D selections with inline assembly creation and loose element management',
  personas: ['Workshop Superintendent', 'VDC Coordinator'],
  states: ['list-view', 'create-form', 'edit-form', 'assembly-creation', 'success-toast'],
  primaryAction: 'Create Work Package',
  misuse: ['Do not use for full Work Package management — use WorkPackagesComponent for table/board views'],
  accessibility: [
    'WP list needs keyboard navigation',
    'Create/edit form must trap focus',
    'Inline assembly form must be navigable via keyboard',
    'Success/error messages must be announced',
  ],
  analytics: [
    'wp_tab_viewed',
    'wp_created_from_3d',
    'wp_edited_from_3d',
    'wp_deleted_from_3d',
    'wp_assembly_created_inline',
  ],
  relatedScenarios: [],
};
