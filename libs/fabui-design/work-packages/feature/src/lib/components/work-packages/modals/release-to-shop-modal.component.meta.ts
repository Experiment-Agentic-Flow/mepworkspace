import { ComponentMeta } from '@hcworkspace/fabui-design/shared/util';

export const meta: ComponentMeta = {
  name: 'Release to Shop Modal',
  domain: 'work-packages',
  pattern: 'list-detail',
  intent: 'Confirmation modal for releasing Work Packages to the shop, splitting eligible from ineligible packages',
  personas: ['Workshop Superintendent', 'Project Manager'],
  states: ['visible', 'hidden', 'all-eligible', 'some-skipped', 'none-eligible'],
  primaryAction: 'Release to Shop',
  misuse: ['Do not use for other bulk actions — this is specific to the release-to-shop workflow'],
  accessibility: [
    'Modal must trap focus when open',
    'Eligible/skipped counts must be announced',
    'Confirm button must be disabled when no eligible packages',
    'Escape key must close modal',
    'Skipped packages list needs explanatory text'
  ],
  analytics: [
    'release_modal_opened',
    'release_confirmed',
    'release_cancelled'
  ],
  relatedScenarios: []
};
