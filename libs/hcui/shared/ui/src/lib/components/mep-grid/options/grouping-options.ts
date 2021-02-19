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
 * Create default scrolling options for the MEP Grid.
 * @praram options: Grid scroll Options. Overlapping options will override their defaults.
 **/
export const createGroupingOptions = (options?: Partial<dxGroupingOptions>): dxGroupingOptions => {
  return { ...defaultGroupingOptions, ...options };
};
