import cloneDeep from 'lodash/cloneDeep';

export interface MEPAppliedResultFilterComponentConfig {
  chipBackgroundColor?: string;
  chipTextColor?: string;
  showChipClearButton?: boolean;
}

export const defaultMEPAppliedResultFilterComponentConfig: MEPAppliedResultFilterComponentConfig = {
  chipBackgroundColor: '#CBCDD6',
  chipTextColor: '#363545',
  showChipClearButton: true,
};

export const createMEPAppliedResultFilterComponentConfig = (
  options: Partial<MEPAppliedResultFilterComponentConfig>
): MEPAppliedResultFilterComponentConfig => {
  const defaultGridOptions = cloneDeep(defaultMEPAppliedResultFilterComponentConfig);
  return { ...defaultGridOptions, ...(options || {}) };
};
