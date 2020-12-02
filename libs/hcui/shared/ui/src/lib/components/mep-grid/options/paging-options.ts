export interface DxPagingOptions {
  enabled: boolean;
  pageIndex: number;
  pageSize: number;
}

export const defaultPagingOptions: DxPagingOptions = {
  enabled: false,
  pageIndex: 0,
  pageSize: 0
};

/**
 * Create default paging options for the MEP Grid.
 * @praram options: Grid Paging Options. Overlapping options will override their defaults.
 **/
export const createPagingOptions = (options?: Partial<DxPagingOptions>): DxPagingOptions => {
  return { ...defaultPagingOptions, ...options };
};
