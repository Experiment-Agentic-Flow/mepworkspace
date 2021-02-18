import { dxDataGridEditing } from 'devextreme/ui/data_grid';

export const defaultEditingOptions: dxDataGridEditing = {
  allowAdding: false,
  allowDeleting: false,
  allowUpdating: true,
  mode: 'row',
  texts: {
    confirmDeleteMessage: null
  },
  useIcons: true,
  selectTextOnEditStart: true
};

/**
 * Create default editing options for the MEP Grid.
 * @praram options: Grid Editing Options. Overlapping options will override their defaults.
 **/
export const createEditingOptions = (options?: Partial<dxDataGridEditing>): dxDataGridEditing => {
  return { ...defaultEditingOptions, ...options };
};