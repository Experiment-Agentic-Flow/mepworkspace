import { dxDataGridSelection } from 'devextreme/ui/data_grid';
import { defaultMEPGridOptions } from './grid-options';
import * as _ from 'lodash';

export interface MEPSelectionOptions extends dxDataGridSelection {
  showRowSelector?: boolean;
}

export const defaultSelectionOptions: MEPSelectionOptions = {
  mode: 'single',
  showCheckBoxesMode: 'none',
  showRowSelector: false,
};

export const createSelectionOptions = (options?: Partial<MEPSelectionOptions>): MEPSelectionOptions => {
  const newDefaultSelectionOptions = _.cloneDeep(defaultSelectionOptions);
  return { ...newDefaultSelectionOptions, ...options };
};
