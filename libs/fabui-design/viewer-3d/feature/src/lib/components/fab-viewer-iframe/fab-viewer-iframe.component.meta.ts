import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: '3D Viewer Iframe',
  domain: 'viewer-3d',
  pattern: 'viewer-with-panels',
  intent: 'Embed the SolidJS fab-viewer-host in an iframe with Angular bridge for auth, model loading, selection, and visual overrides',
  personas: ['VDC Coordinator', 'Project Manager', 'Workshop Superintendent'],
  states: ['loading', 'ready', 'error'],
  primaryAction: undefined,
  misuse: ['Do not use standalone — always wrap in a parent that manages panels and toolbar'],
  accessibility: [
    'Iframe must have descriptive title attribute',
    'Loading/error states must be announced to screen readers',
    'Viewer keyboard shortcuts documented in viewer-shortcuts overlay'
  ],
  analytics: [
    'viewer_loaded',
    'viewer_model_loaded',
    'viewer_model_error',
    'viewer_selection_changed'
  ],
  relatedScenarios: ['VIEWER_3D_FILTER_PANEL_WORKFLOW_EXTRACTION.md']
};
