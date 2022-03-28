import cloneDeep from 'lodash-es/cloneDeep';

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

export interface MEPGroupingOptions extends dxGroupingOptions {
  onGroupingSelectionChanged?: (groupKeys: string[]) => void;
}

export const defaultGroupingOptions: MEPGroupingOptions = {
  autoExpandAll: false,
  contextMenuEnabled: false,
  onGroupingSelectionChanged(groupKeys: string[]) {},
};

/**
 * Create default grouping options for the MEP Grid.
 * @param options: Grid group Options. Overlapping options will override their defaults.
 **/
export const createGroupingOptions = (options?: Partial<MEPGroupingOptions>): MEPGroupingOptions => {
  const newDefaultGroupingOptions = cloneDeep(defaultGroupingOptions);
  return { ...newDefaultGroupingOptions, ...options };
};
