import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Assemblies Tab',
  domain: 'viewer-3d',
  pattern: 'viewer-with-panels',
  intent: 'Inline assembly creation and editing from 3D element selection with batch mode and progressive disclosure',
  personas: ['VDC Coordinator', 'Workshop Superintendent'],
  states: [
    'list-view',
    'create-form',
    'edit-form',
    'batch-mode',
    'creation-error',
    'wp-conflict-warning',
    'success-toast',
  ],
  primaryAction: 'Create Assembly',
  misuse: ['Do not use outside Model Panel — this is a tab within ModelPanelComponent'],
  accessibility: [
    'Assembly list needs keyboard navigation',
    'Create/edit form must trap focus when open',
    'Batch mode toggle needs accessible label',
    'Error and success messages must be announced via aria-live',
  ],
  analytics: [
    'assembly_tab_viewed',
    'assembly_created',
    'assembly_edited',
    'assembly_deleted',
    'assembly_batch_created',
    'assembly_colorized',
  ],
  relatedScenarios: [],
};
