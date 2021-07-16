import { dxDataGridSelection } from 'devextreme/ui/data_grid';

export interface MEPSelectionOptions extends dxDataGridSelection {
  showRowSelector?: boolean;
}

export const defaultSelectionOptions: MEPSelectionOptions = {
  mode: 'single',
  showCheckBoxesMode: 'none',
  showRowSelector: false
};

export const createSelectionOptions = (options?: Partial<MEPSelectionOptions>): MEPSelectionOptions => {
  return { ...defaultSelectionOptions, ...options };
};
