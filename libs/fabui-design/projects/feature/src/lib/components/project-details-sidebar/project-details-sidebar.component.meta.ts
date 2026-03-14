import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Project Details Sidebar',
  domain: 'projects',
  pattern: 'list-detail',
  intent: 'Read-only sidebar displaying project info, stats, tags, team members, and metadata',
  personas: ['Project Manager', 'Workshop Superintendent'],
  states: ['populated'],
  primaryAction: undefined,
  misuse: ['Do not use for editing — this is read-only display; use ProjectSettingsComponent for edits'],
  accessibility: [
    'Stats grid cells need accessible labels',
    'Tags must be announced as a list',
    'Priority badge needs aria-label'
  ],
  analytics: [
    'project_sidebar_viewed'
  ],
  relatedScenarios: []
};
