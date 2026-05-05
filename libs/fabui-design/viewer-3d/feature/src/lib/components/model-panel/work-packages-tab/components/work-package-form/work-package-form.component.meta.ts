import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Work Package Form (3D)',
  domain: 'viewer-3d',
  pattern: 'viewer-with-panels',
  intent: 'Form for creating or editing Work Packages in the 3D viewer with sections for details, assemblies checklist, loose elements, and tags',
  personas: ['Workshop Superintendent', 'VDC Coordinator'],
  states: ['create-mode', 'edit-mode', 'sections-expanded', 'sections-collapsed'],
  primaryAction: 'Create Work Package',
  misuse: ['Do not use outside WorkPackagesTabComponent — form depends on viewer element selection context'],
  accessibility: [
    'Collapsible sections need aria-expanded state',
    'Assembly checklist needs checkbox group semantics',
    'Loose element list needs keyboard-removable items',
    'Date picker must be keyboard-operable',
    'Tag input must announce selected tags',
    'Colour opens a Modus dropdown; palette swatches use aria-pressed; trigger has buttonAriaLabel'
  ],
  analytics: [
    'wp_form_opened',
    'wp_form_created',
    'wp_form_updated',
    'wp_form_cancelled'
  ],
  relatedScenarios: []
};
