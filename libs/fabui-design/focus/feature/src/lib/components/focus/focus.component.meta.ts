import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Focus View',
  domain: 'viewer-3d',
  pattern: 'viewer-with-panels',
  intent: 'Focused drill-down into a Work Package or Assembly with embedded 3D viewer, details, and BOM',
  personas: ['Workshop Superintendent', 'VDC Coordinator', 'Shop Worker'],
  states: ['no-context', 'loading', 'wp-focus', 'assembly-focus', 'assembly-creation', 'bom-ready', 'resizing'],
  primaryAction: 'Create Assembly',
  misuse: ['Do not use for full model exploration — use the main 3D Viewer page instead'],
  accessibility: [
    'Splitter must be keyboard-resizable',
    'Assembly list requires keyboard navigation',
    'Back navigation must have descriptive label',
    'Mode settings dropdown must trap focus when open',
  ],
  analytics: [
    'focus_view_opened',
    'focus_assembly_drilled',
    'focus_assembly_created',
    'focus_back_to_viewer',
    'focus_back_to_wp',
  ],
  relatedScenarios: [],
};
