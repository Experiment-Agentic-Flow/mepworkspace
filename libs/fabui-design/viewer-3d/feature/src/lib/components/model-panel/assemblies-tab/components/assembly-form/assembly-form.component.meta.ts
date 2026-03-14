import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Assembly Form',
  domain: 'viewer-3d',
  pattern: 'viewer-with-panels',
  intent: 'Form for creating or editing assemblies with prefix auto-complete, auto-incrementing number, domain detection, WP assignment, and color',
  personas: ['VDC Coordinator', 'Workshop Superintendent'],
  states: ['create-mode', 'edit-mode', 'valid', 'invalid', 'name-validation-error'],
  primaryAction: 'Create Assembly',
  misuse: ['Do not use outside AssembliesTabComponent — form state depends on selected 3D elements'],
  accessibility: [
    'Prefix autocomplete must announce suggestion count',
    'Number input must have associated label',
    'Work package dropdown needs accessible label',
    'Color picker must be keyboard-operable',
    'Validation error must be linked to field via aria-describedby'
  ],
  analytics: [
    'assembly_form_opened',
    'assembly_form_submitted',
    'assembly_form_cancelled'
  ],
  relatedScenarios: []
};
