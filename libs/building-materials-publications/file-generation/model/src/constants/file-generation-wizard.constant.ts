export const WIZARDS_STEPS = {
  publicationType: 'publicationType',
  manufacturer: 'manufacturer',
  exportParameters: 'exportParameters',
};

export const WIZARD_STEPS_TITLE = {
  publicationType: 'Select Publication Type',
  manufacturer: 'Select Manufacturer',
  exportParameters: 'Review Export Parameters',
};

export const WIZARD_STEP_KEYS = Object.keys(WIZARDS_STEPS) as (keyof typeof WIZARDS_STEPS)[];

export const INITIAL_STEPPER_CONFIG = [
  {
    label: WIZARD_STEPS_TITLE.publicationType,
    customClass: 'active',
    color: 'primary',
  },
  {
    label: WIZARD_STEPS_TITLE.manufacturer,
    color: 'primary',
  },
  {
    label: WIZARD_STEPS_TITLE.exportParameters,
    color: 'primary',
  },
];
