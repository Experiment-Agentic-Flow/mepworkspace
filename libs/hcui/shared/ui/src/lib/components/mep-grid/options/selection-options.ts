import { dxDataGridSelection } from 'devextreme/ui/data_grid';

export const defaultSelectionOptions: dxDataGridSelection = {
  mode: 'single',
  showCheckBoxesMode: 'none'
};

export const createSelectionOptions = (options?: Partial<dxDataGridSelection>): dxDataGridSelection => {
  return { ...defaultSelectionOptions, ...options };
};
