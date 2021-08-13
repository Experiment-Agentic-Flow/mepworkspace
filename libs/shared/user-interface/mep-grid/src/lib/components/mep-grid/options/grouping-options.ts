import { defaultMEPGridOptions } from './grid-options';
import * as _ from 'lodash';

export interface dxGroupingOptions {
  allowCollapsing?: boolean;
  autoExpandAll?: boolean;
  contextMenuEnabled?: boolean;
  expandMode?: 'buttonClick' | 'rowClick';
  texts?: {
    groupByThisColumn?: string;
    groupContinuedMessage?: string;
    groupContinuesMessage?: string;
    ungroup?: string;
    ungroupAll?: string;
  };
}

export const defaultGroupingOptions: dxGroupingOptions = {
  autoExpandAll: false,
  contextMenuEnabled: false,
};

/**
 * Create default grouping options for the MEP Grid.
 * @param options: Grid group Options. Overlapping options will override their defaults.
 **/
export const createGroupingOptions = (options?: Partial<dxGroupingOptions>): dxGroupingOptions => {
  const newDefaultGroupingOptions = _.cloneDeep(defaultGroupingOptions);
  return { ...newDefaultGroupingOptions, ...options };
};
