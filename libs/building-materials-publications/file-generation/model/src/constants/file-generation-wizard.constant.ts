export const FILE_GENERATION_WIZARD_STEPS = {
  publicationType: 'Select Publication Type',
  manufacturer: 'Select Manufacturer',
  exportParameters: 'Review Export Parameters',
};

export const INITIAL_STEPPER_CONFIG = [
  {
    label: FILE_GENERATION_WIZARD_STEPS.publicationType,
    customClass: 'active',
    color: 'primary',
  },
  {
    label: FILE_GENERATION_WIZARD_STEPS.manufacturer,
    color: 'primary',
  },
  {
    label: FILE_GENERATION_WIZARD_STEPS.exportParameters,
    color: 'primary',
  },
];
