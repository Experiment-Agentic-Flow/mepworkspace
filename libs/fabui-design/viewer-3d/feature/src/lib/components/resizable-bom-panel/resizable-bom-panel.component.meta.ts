import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Resizable BOM Panel',
  domain: 'viewer-3d',
  pattern: 'viewer-with-panels',
  intent: 'Wrapper around BOM Panel adding open/close, side/bottom layout toggle, and drag-to-resize with localStorage persistence',
  personas: ['VDC Coordinator', 'Material Manager'],
  states: ['open', 'closed', 'layout-side', 'layout-bottom', 'resizing'],
  primaryAction: undefined,
  misuse: ['Do not render without a sibling viewer — dispatches bom-panel-resize events for viewer coordination'],
  accessibility: [
    'Resize handle must be keyboard-operable',
    'Layout toggle needs aria-label describing current layout',
    'Open/close transition should respect prefers-reduced-motion'
  ],
  analytics: [
    'bom_panel_layout_changed',
    'bom_panel_resized',
    'bom_panel_toggled'
  ],
  relatedScenarios: ['BOM_WORKFLOW_EXTRACTION.md']
};
