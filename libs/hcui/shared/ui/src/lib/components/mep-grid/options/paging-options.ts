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

export const createPagingOptions = (options?: Partial<DxPagingOptions>): DxPagingOptions => {
  return { ...defaultPagingOptions, ...options };
};
