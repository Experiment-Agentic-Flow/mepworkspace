import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Assembly Panel',
  domain: 'viewer-3d',
  pattern: 'viewer-with-panels',
  intent: 'Floating panel for creating, listing, and managing assemblies from selected 3D elements',
  personas: ['VDC Coordinator', 'Workshop Superintendent'],
  states: ['open', 'tab-list', 'tab-create', 'tab-suggestions', 'preview-loading', 'creating'],
  primaryAction: 'Create Assembly',
  misuse: ['Do not use for editing existing assembly properties — use AssemblyFormComponent'],
  accessibility: [
    'Tab navigation must support keyboard arrow keys',
    'Prefix autocomplete must announce suggestions',
    'Assembly list items need accessible names',
    'Create button must be disabled when selection is empty'
  ],
  analytics: [
    'assembly_panel_opened',
    'assembly_created',
    'assembly_preview_generated',
    'assembly_highlighted',
    'assembly_isolated'
  ],
  relatedScenarios: []
};
