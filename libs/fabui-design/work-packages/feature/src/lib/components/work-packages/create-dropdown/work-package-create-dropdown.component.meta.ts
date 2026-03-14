import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Work Package Create Dropdown',
  domain: 'work-packages',
  pattern: 'list-detail',
  intent: 'Dropdown form for creating Work Packages with optional model selection for "Create + Add 3D" flow',
  personas: ['Workshop Superintendent', 'Project Manager'],
  states: ['form-step', 'model-select-step', 'loading-projects', 'loading-tc-files'],
  primaryAction: 'Create Work Package',
  misuse: ['Do not use inside the 3D viewer — use WorkPackageFormComponent for in-viewer creation'],
  accessibility: [
    'Dropdown must trap focus when open',
    'Escape key must close the dropdown',
    'Form fields need associated labels',
    'Model selection list must support keyboard navigation',
    'Loading state must be announced'
  ],
  analytics: [
    'wp_create_dropdown_opened',
    'wp_created_from_dropdown',
    'wp_created_with_3d_model',
    'wp_create_dropdown_cancelled'
  ],
  relatedScenarios: []
};
