import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Create Project Wizard',
  domain: 'projects',
  pattern: 'wizard',
  intent:
    'Guide users through multi-step project creation: mode selection, integrations, basics, tags, location, and contacts',
  personas: ['Project Manager'],
  states: [
    'step-0-mode',
    'step-1-integrations',
    'step-2-basics',
    'step-3-tags',
    'step-4-location',
    'step-5-contacts',
    'validation-errors',
    'creating',
    'cancel-confirmation',
  ],
  primaryAction: 'Create Project',
  misuse: ['Do not use for editing existing projects — use ProjectSettingsComponent instead'],
  accessibility: [
    'Stepper must announce current step and total steps',
    'Step navigation via stepper must only allow completed steps',
    'Cancel confirmation modal must trap focus',
    'Form validation errors must be announced',
  ],
  analytics: [
    'project_wizard_started',
    'project_wizard_step_changed',
    'project_wizard_completed',
    'project_wizard_cancelled',
  ],
  relatedScenarios: [],
};
