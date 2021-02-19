// https://js.devexpress.com/Documentation/ApiReference/UI_Components/dxDataGrid/Configuration/filterRow
export interface DxFilterRowOptions {
  applyFilter?: string;
  applyFilterText?: string;
  betweenEndText?: string;
  betweenStartText?: string;
  resetOperationText?: string;
  showAllText?: string;
  showOperationChooser?: boolean;
  visible?: boolean;
  operationDescriptions?: {
    between?: string;
    contains?: string;
    endsWith?: string;
    equal?: string;
    greaterThan?: string;
    greaterThanOrEqual?: string;
    lessThan?: string;
    lessThanOrEqual?: string;
    notContains?: string;
    notEqual?: string;
    startsWith?: string;
  };
}

export const defaultFilterRowOptions: DxFilterRowOptions = {
  visible: false
};

/**
 * Create filter row options for the MEP Grid.
 * @praram options: Grid filter row options. Overlapping options will override their defaults.
 **/
export const createFilterRowOptions = (options?: Partial<DxFilterRowOptions>): DxFilterRowOptions => {
  return { ...defaultFilterRowOptions, ...options };
};
