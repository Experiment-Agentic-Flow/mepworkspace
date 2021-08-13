import { dxDataGridEditing } from 'devextreme/ui/data_grid';
import { defaultMEPGridOptions } from './grid-options';
import * as _ from 'lodash';

export const defaultEditingOptions: dxDataGridEditing = {
  allowAdding: false,
  allowDeleting: false,
  allowUpdating: true,
  mode: 'row',
  texts: {
    confirmDeleteMessage: null,
  },
  useIcons: true,
  selectTextOnEditStart: true,
};

/**
 * Create default editing options for the MEP Grid.
 * @param options: Grid Editing Options. Overlapping options will override their defaults.
 **/
export const createEditingOptions = (options?: Partial<dxDataGridEditing>): dxDataGridEditing => {
  const newDefaultEditingOptions = _.cloneDeep(defaultEditingOptions);
  return { ...newDefaultEditingOptions, ...options };
};
