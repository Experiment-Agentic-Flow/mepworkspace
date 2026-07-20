import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Project Details',
  domain: 'projects',
  pattern: 'list-detail',
  intent: 'View and navigate project details across Dashboard, Files, Work Packages, and Activity tabs',
  personas: ['Project Manager', 'VDC Coordinator', 'Material Manager'],
  states: ['loading', 'error', 'populated', 'tab-dashboard', 'tab-files', 'tab-work-packages', 'tab-activity'],
  primaryAction: 'Open 3D Viewer',
  misuse: ['Do not use for editing project settings — use ProjectSettingsComponent instead'],
  accessibility: [
    'Tab navigation must support keyboard arrow keys',
    'Back button needs descriptive aria-label',
    'File list items need accessible names',
    'Loading overlay must announce to screen readers',
  ],
  analytics: [
    'project_details_viewed',
    'project_tab_changed',
    'project_viewer_opened',
    'project_file_clicked',
    'project_model_loaded',
  ],
  relatedScenarios: [],
};
