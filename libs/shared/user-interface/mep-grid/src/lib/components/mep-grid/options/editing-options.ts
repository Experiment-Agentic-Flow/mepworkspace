import { Editing } from 'devextreme/ui/data_grid';
import cloneDeep from 'lodash/cloneDeep';

export interface MEPEditingOptions extends Editing {
  /**
   * When enabled the new row is the only row that can be interacted while active
   **/
  newRowHasExclusiveSelection?: boolean;
}

export const defaultEditingOptions: MEPEditingOptions = {
  allowAdding: false,
  allowDeleting: false,
  allowUpdating: true,
  mode: 'row',
  texts: {
    confirmDeleteMessage: null,
  },
  useIcons: true,
  selectTextOnEditStart: true,
  newRowHasExclusiveSelection: true,
};

/**
 * Create default editing options for the MEP Grid.
 * @param options: Grid Editing Options. Overlapping options will override their defaults.
 **/
export const createEditingOptions = (options?: Partial<MEPEditingOptions>): MEPEditingOptions => {
  const newDefaultEditingOptions = cloneDeep(defaultEditingOptions);
  return { ...newDefaultEditingOptions, ...options };
};
