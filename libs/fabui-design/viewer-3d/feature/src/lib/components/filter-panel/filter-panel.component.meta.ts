import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Viewer Filter Panel',
  domain: 'viewer-3d',
  pattern: 'viewer-with-panels',
  intent: 'Docked side panel for filtering projects in the 3D viewer by status, priority, project type, due date, and team members',
  personas: ['VDC Coordinator', 'Project Manager'],
  states: ['open', 'closed', 'closing-animation', 'filters-active', 'no-filters'],
  primaryAction: undefined,
  misuse: ['Do not confuse with FiltersTabComponent — this filters projects, not model/BOM data'],
  accessibility: [
    'Panel slide animation must respect prefers-reduced-motion',
    'Checkbox groups need fieldset/legend',
    'Close button needs descriptive aria-label'
  ],
  analytics: [
    'viewer_filter_panel_opened',
    'viewer_filter_panel_closed',
    'viewer_filter_changed'
  ],
  relatedScenarios: ['VIEWER_3D_FILTER_PANEL_WORKFLOW_EXTRACTION.md']
};
