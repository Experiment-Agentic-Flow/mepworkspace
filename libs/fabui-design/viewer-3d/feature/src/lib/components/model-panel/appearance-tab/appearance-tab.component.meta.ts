import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Appearance Tab',
  domain: 'viewer-3d',
  pattern: 'viewer-with-panels',
  intent: 'Control 3D viewer visual appearance: color-by mode, tags, measurements, transparency, and legend',
  personas: ['VDC Coordinator', 'Workshop Superintendent'],
  states: ['color-by-default', 'color-by-assemblies', 'color-by-work-packages', 'color-by-status', 'legend-visible'],
  primaryAction: undefined,
  misuse: ['Do not use outside Model Panel — this is a tab within ModelPanelComponent'],
  accessibility: [
    'Color-by mode selector needs radio group semantics',
    'Legend items need accessible color descriptions',
    'Toggle switches need descriptive labels',
    'Opacity slider needs aria-valuemin/max/now',
  ],
  analytics: [
    'appearance_color_by_changed',
    'appearance_tags_toggled',
    'appearance_measurements_toggled',
    'appearance_transparency_changed',
  ],
  relatedScenarios: [],
};
