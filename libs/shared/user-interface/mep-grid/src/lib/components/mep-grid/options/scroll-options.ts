import { dxDataGridScrolling } from 'devextreme/ui/data_grid';
import { defaultMEPGridOptions } from './grid-options';
import * as _ from 'lodash';

export const defaultScrollOptions: dxDataGridScrolling = {
  columnRenderingMode: 'standard',
  mode: 'standard',
  rowRenderingMode: 'standard',
  showScrollbar: 'onScroll',
  useNative: 'auto',
};

/**
 * Create default scrolling options for the MEP Grid.
 * @param options: Grid scroll Options. Overlapping options will override their defaults.
 **/
export const createScrollOptions = (options?: Partial<dxDataGridScrolling>): dxDataGridScrolling => {
  const newDefaultScrollOptions = _.cloneDeep(defaultScrollOptions);
  return { ...newDefaultScrollOptions, ...options };
};
