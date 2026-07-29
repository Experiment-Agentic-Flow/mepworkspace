import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Project Settings',
  domain: 'projects',
  pattern: 'settings-form',
  intent: 'Edit project configuration: basics, location, contacts, integrations, tags, and notifications',
  personas: ['Project Manager'],
  states: ['loading', 'error', 'clean', 'dirty', 'validation-errors', 'saving', 'conflict-modal'],
  primaryAction: 'Save Changes',
  misuse: ['Do not use for project creation — use CreateProjectWizardComponent instead'],
  accessibility: [
    'Section navigation must support keyboard',
    'Form fields need associated labels via modus components',
    'Save/Revert buttons must indicate dirty state',
    'Validation errors must be linked to their fields via aria-describedby',
  ],
  analytics: [
    'project_settings_viewed',
    'project_settings_saved',
    'project_settings_reverted',
    'project_integration_connected',
    'project_integration_disconnected',
  ],
  relatedScenarios: [],
};
