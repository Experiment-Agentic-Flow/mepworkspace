export interface DxScrollOptions {
  columnRenderingMode: 'standard' | 'virtual';
  mode: 'standard' | 'virtual' | 'infinite';
  rowRenderingMode: 'standard' | 'virtual';
  showScrollbar: 'onScroll' | 'always' | 'never' | 'onHover';
  useNative: 'auto' | 'true' | 'false';
}

export const defaultScrollOptions: DxScrollOptions = {
  columnRenderingMode: 'standard',
  mode: 'standard',
  rowRenderingMode: 'standard',
  showScrollbar: 'onScroll',
  useNative: 'auto'
};

export const createScrollOptions = (options?: Partial<DxScrollOptions>): DxScrollOptions => {
  return { ...defaultScrollOptions, ...options };
};
