import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Color By Overlay',
  domain: 'viewer-3d',
  pattern: 'viewer-with-panels',
  intent:
    'Floating overlay with select control to change how 3D model geometry is colored (Default, Assemblies, Work Packages, Status)',
  personas: ['VDC Coordinator', 'Workshop Superintendent'],
  states: [
    'default-mode',
    'assemblies-mode',
    'work-packages-mode',
    'status-mode',
    'position-default',
    'position-below-toolbar',
    'position-below-contextual',
  ],
  primaryAction: undefined,
  misuse: [
    'Do not use for the full appearance tab controls — use AppearanceTabComponent for tags, measurements, and transparency',
  ],
  accessibility: [
    'Select must have accessible label describing its purpose',
    'Selected mode must be announced on change',
    'Overlay must not obstruct keyboard focus on the viewer',
  ],
  analytics: ['color_by_mode_changed'],
  relatedScenarios: [],
};
