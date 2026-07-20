import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'BOM Panel',
  domain: 'viewer-3d',
  pattern: 'viewer-with-panels',
  intent: 'Display Bill of Materials grid with bidirectional 3D viewer selection sync, detachable window, and export',
  personas: ['VDC Coordinator', 'Material Manager', 'Project Manager'],
  states: ['loading', 'error', 'populated', 'empty', 'item-selected', 'multi-selected', 'detached'],
  primaryAction: undefined,
  misuse: ['Do not embed directly — use ResizableBomPanelComponent for layout management'],
  accessibility: [
    'Grid must support keyboard navigation and row selection',
    'Detach/attach action needs descriptive aria-label',
    'Export button needs aria-label',
    'Auto-select toggle needs accessible label',
  ],
  analytics: [
    'bom_panel_opened',
    'bom_item_selected',
    'bom_exported',
    'bom_detached',
    'bom_attached',
    'bom_viewer_synced',
  ],
  relatedScenarios: ['BOM_WORKFLOW_EXTRACTION.md'],
};
