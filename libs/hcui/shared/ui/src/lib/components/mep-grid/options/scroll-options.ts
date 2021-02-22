import { dxDataGridScrolling } from 'devextreme/ui/data_grid';

export const defaultScrollOptions: dxDataGridScrolling = {
  columnRenderingMode: 'standard',
  mode: 'standard',
  rowRenderingMode: 'standard',
  showScrollbar: 'onScroll',
  useNative: 'auto'
};

/**
 * Create default scrolling options for the MEP Grid.
 * @praram options: Grid scroll Options. Overlapping options will override their defaults.
 **/
export const createScrollOptions = (options?: Partial<dxDataGridScrolling>): dxDataGridScrolling => {
  return { ...defaultScrollOptions, ...options };
};
