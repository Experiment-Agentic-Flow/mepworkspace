export interface DxGroupingOptions {
  allowCollapsing?: boolean;
  autoExpandAll?: boolean;
  contextMenuEnabled?: boolean;
  expandMode?: string;
  texts?: {
    groupByThisColumn?: string;
    groupContinuedMessage?: string;
    groupContinuesMessage?: string;
    ungroup?: string;
    ungroupAll?: string;
  };
}

export const defaultGroupingOptions: DxGroupingOptions = {
  autoExpandAll: false,
  contextMenuEnabled: false,
};

/**
 * Create default scrolling options for the MEP Grid.
 * @praram options: Grid scroll Options. Overlapping options will override their defaults.
 **/
export const createGroupingOptions = (options?: Partial<DxGroupingOptions>): DxGroupingOptions => {
  return { ...defaultGroupingOptions, ...options };
};
