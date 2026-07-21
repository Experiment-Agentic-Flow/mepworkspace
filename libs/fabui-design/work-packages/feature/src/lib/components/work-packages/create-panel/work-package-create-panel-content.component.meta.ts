import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Work Package Create Panel Content',
  domain: 'work-packages',
  pattern: 'list-detail',
  intent:
    'Form content for creating and editing Work Packages inside a side panel, including optional model selection for Create + Add 3D flow',
  personas: ['Workshop Superintendent', 'Project Manager'],
  states: ['form-step', 'model-select-step', 'loading-projects', 'loading-tc-files'],
  primaryAction: 'Create Work Package',
  misuse: ['Do not use inside the 3D viewer — use WorkPackageFormComponent for in-viewer creation'],
  accessibility: [
    'Escape must step back within the flow or dismiss with dirty confirmation via Cancel',
    'Form fields need associated labels',
    'Loading state must be announced',
  ],
  analytics: [
    'wp_create_panel_opened',
    'wp_created_from_panel',
    'wp_created_with_3d_model',
    'wp_create_panel_cancelled',
  ],
  relatedScenarios: [],
};
