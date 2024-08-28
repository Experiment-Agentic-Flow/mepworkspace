import { Editing } from 'devextreme/ui/data_grid';
import cloneDeep from 'lodash/cloneDeep';

export interface MEPEditingOptions extends Editing {
  /**
   * When enabled the min value specified as part of editor options will be strictly enforced. Null values
   * will be overriden to be the specified minimum value.
   *
   * This setting applies when a value is deleted from the cell by pressing delete or backspace. It is enabled by default.
   **/
  enforceMinValue?: boolean;

  /**
   * When enabled the new row becomes the only row that can be interacted with while active.
   *
   * This setting is enabled by default.
   **/
  newRowHasExclusivity?: boolean;

  /**
   * When enabled the cell value that contains white spaces will be automatically trimmed.
   *
   * This setting applies when a cell is updated. It is disabled by default.
   **/
  trimValues?: boolean;
}

export const defaultEditingOptions: MEPEditingOptions = {
  allowAdding: false,
  allowDeleting: false,
  allowUpdating: true,
  enforceMinValue: true,
  mode: 'row',
  texts: {
    confirmDeleteMessage: null,
  },
  useIcons: true,
  selectTextOnEditStart: true,
  newRowHasExclusivity: true,
  trimValues: false,
};

/**
 * Create default editing options for the MEP Grid.
 * @param options: Grid Editing Options. Overlapping options will override their defaults.
 **/
export const createEditingOptions = (options?: Partial<MEPEditingOptions>): MEPEditingOptions => {
  const newDefaultEditingOptions = cloneDeep(defaultEditingOptions);
  return { ...newDefaultEditingOptions, ...options };
};
