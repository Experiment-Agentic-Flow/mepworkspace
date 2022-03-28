import cloneDeep from 'lodash-es/cloneDeep';

export interface dxFilterOptions {
  visible: boolean;
  operationDescriptions: any;
  resetOperationText: string;
  showAllText: string;
}

export const defaultFilterOptions: dxFilterOptions = {
  visible: false,
  operationDescriptions: undefined,
  resetOperationText: undefined,
  showAllText: undefined,
};

/**
 * Create default filter row options for the MEP Grid.
 * @param options: Grid filter row Options. Overlapping options will override their defaults.
 **/
export const createFilterOptions = (options?: Partial<dxFilterOptions>): dxFilterOptions => {
  const newDefaultFilterOptions = cloneDeep(defaultFilterOptions);
  return { ...newDefaultFilterOptions, ...options };
};
