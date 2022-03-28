import { dxDataGridSelection } from 'devextreme/ui/data_grid';
import cloneDeep from 'lodash-es/cloneDeep';

export interface MEPSelectionOptions extends dxDataGridSelection {
  contextMenuItems?: any [];
  showRowSelector?: boolean;
  selectAll?: boolean | undefined;
  selectionValueChanged?(e: unknown): any;
  menuItemClick?(e: unknown): any;
}

export const defaultSelectionOptions: MEPSelectionOptions = {
  mode: 'single',
  showCheckBoxesMode: 'none',
  showRowSelector: false,
  selectAll: false,
  contextMenuItems: [],
  selectionValueChanged(e) {},
  menuItemClick(e){},
};

export const createSelectionOptions = (options?: Partial<MEPSelectionOptions>): MEPSelectionOptions => {
  const newDefaultSelectionOptions = cloneDeep(defaultSelectionOptions);
  return { ...newDefaultSelectionOptions, ...options };
};
