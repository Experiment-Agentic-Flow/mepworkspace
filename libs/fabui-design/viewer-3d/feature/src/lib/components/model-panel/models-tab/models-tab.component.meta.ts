import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Models Tab',
  domain: 'viewer-3d',
  pattern: 'viewer-with-panels',
  intent: 'List model files from Trimble Connect with visibility toggles, conversion status, and search',
  personas: ['VDC Coordinator', 'Project Manager'],
  states: ['loading', 'populated', 'empty', 'conversion-in-progress', 'search-filtered'],
  primaryAction: undefined,
  misuse: ['Do not use outside Model Panel — this is a tab within ModelPanelComponent'],
  accessibility: [
    'Model list items need accessible names including file type',
    'Visibility toggle needs aria-label per model',
    'Search input needs aria-label',
    'Conversion status must be announced'
  ],
  analytics: [
    'models_tab_viewed',
    'model_visibility_toggled',
    'model_conversion_requested',
    'models_searched'
  ],
  relatedScenarios: []
};
