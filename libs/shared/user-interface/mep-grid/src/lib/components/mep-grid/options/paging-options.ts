import { GridBasePaging } from 'devextreme/ui/data_grid';
import cloneDeep from 'lodash-es/cloneDeep';

export interface dxPagingOptions extends GridBasePaging {}

export const defaultPagingOptions: dxPagingOptions = {
  enabled: false,
  pageIndex: 0,
  pageSize: 0,
};

/**
 * Create default paging options for the MEP Grid.
 * @param options: Grid Paging Options. Overlapping options will override their defaults.
 **/
export const createPagingOptions = (options?: Partial<dxPagingOptions>): dxPagingOptions => {
  const newDefaultPagingOptions = cloneDeep(defaultPagingOptions);
  return { ...newDefaultPagingOptions, ...options };
};
