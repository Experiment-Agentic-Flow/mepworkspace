import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Project Dashboard',
  domain: 'projects',
  pattern: 'dashboard',
  intent: 'Display project KPIs (progress, work packages, completed, team), work package list, and 3D models overview',
  personas: ['Project Manager', 'Workshop Superintendent'],
  states: ['loading-models', 'empty-work-packages', 'empty-models', 'populated'],
  primaryAction: 'Open 3D Viewer',
  misuse: ['Do not use as a standalone page — this is a tab within ProjectDetailsComponent'],
  accessibility: [
    'Metric tiles should be announced as a group',
    'Work package list items need accessible labels',
    'Model thumbnails need alt text',
  ],
  analytics: [
    'project_dashboard_viewed',
    'project_viewer_opened',
    'project_model_opened',
    'project_wp_view_all_clicked',
  ],
  relatedScenarios: [],
};
