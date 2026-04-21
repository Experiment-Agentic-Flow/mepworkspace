import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Project Settings Header',
  domain: 'projects',
  pattern: 'settings-form',
  intent: 'Header bar for project settings page with back navigation and project name display',
  personas: ['Project Manager'],
  states: ['standalone', 'embedded'],
  primaryAction: undefined,
  misuse: ['Do not use outside ProjectSettingsComponent context'],
  accessibility: [
    'Back button must have descriptive aria-label including project name',
    'Header must use proper heading level (h1 or h2)'
  ],
  analytics: [
    'project_settings_back_clicked'
  ],
  relatedScenarios: []
};
