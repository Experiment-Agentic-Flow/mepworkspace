import cloneDeep from 'lodash/cloneDeep';

export interface AppliedResultFilterComponentConfig {
  chipBackgroundColor?: string;
  chipTextColor?: string;
  showChipClearButton?: boolean;
}

export const defaultAppliedResultFilterComponentConfig: AppliedResultFilterComponentConfig = {
  chipBackgroundColor: '#CBCDD6',
  chipTextColor: '#363545',
  showChipClearButton: false,
};

export const createAppliedResultFilterComponentConfig = (
  options: Partial<AppliedResultFilterComponentConfig>
): AppliedResultFilterComponentConfig => {
  const defaultGridOptions = cloneDeep(defaultAppliedResultFilterComponentConfig);
  return { ...defaultGridOptions, ...(options || {}) };
};
