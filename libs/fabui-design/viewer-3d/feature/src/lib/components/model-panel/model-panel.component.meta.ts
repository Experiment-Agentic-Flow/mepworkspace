import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Model Panel',
  domain: 'viewer-3d',
  pattern: 'viewer-with-panels',
  intent: 'Multi-view side panel hosting Project Models, Assemblies, Work Packages, Filters, BOM, and Appearance tabs',
  personas: ['VDC Coordinator', 'Project Manager', 'Workshop Superintendent'],
  states: [
    'open',
    'closed',
    'closing',
    'view-models',
    'view-assemblies',
    'view-work-packages',
    'view-filters',
    'view-bom',
    'view-appearance',
    'assembly-create-mode',
    'batch-mode',
  ],
  primaryAction: undefined,
  misuse: ['Do not use outside the 3D Viewer page — this is tightly coupled to viewer state'],
  accessibility: [
    'View switching toolbar needs aria-label per button',
    'Panel resize must be keyboard-accessible',
    'Active view must be announced on change',
    'Close button needs descriptive label',
  ],
  analytics: ['model_panel_opened', 'model_panel_view_changed', 'model_panel_closed', 'model_panel_resized'],
  relatedScenarios: ['BOM_WORKFLOW_EXTRACTION.md'],
};
