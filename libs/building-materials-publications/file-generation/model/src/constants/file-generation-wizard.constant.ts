export const FILE_GENERATION_WIZARD_STEPS = {
  selectPublicationType: 'Select Publication Type',
  selectManufacturer: 'Select Manufacturer',
  reviewExportParameters: 'Review Export Parameters',
};

export const INITIAL_STEPPER_CONFIG = [
  {
    label: FILE_GENERATION_WIZARD_STEPS.selectPublicationType,
    customClass: 'active',
    color: 'primary',
  },
  {
    label: FILE_GENERATION_WIZARD_STEPS.selectManufacturer,
    color: 'primary',
  },
  {
    label: FILE_GENERATION_WIZARD_STEPS.reviewExportParameters,
    color: 'primary',
  },
];
