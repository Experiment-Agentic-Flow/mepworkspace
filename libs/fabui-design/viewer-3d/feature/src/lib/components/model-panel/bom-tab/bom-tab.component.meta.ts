import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'BOM Tab',
  domain: 'viewer-3d',
  pattern: 'viewer-with-panels',
  intent: 'Display a simple list of BOM parts (id, part number, name, material, dimensions) within the Model Panel',
  personas: ['VDC Coordinator', 'Material Manager'],
  states: ['loading', 'error', 'populated', 'empty'],
  primaryAction: undefined,
  misuse: ['Do not use for full BOM grid functionality — use BomGridComponent instead'],
  accessibility: [
    'Parts list must support keyboard navigation',
    'Loading and error states must be announced'
  ],
  analytics: [
    'bom_tab_viewed',
    'bom_tab_refreshed'
  ],
  relatedScenarios: ['BOM_WORKFLOW_EXTRACTION.md']
};
