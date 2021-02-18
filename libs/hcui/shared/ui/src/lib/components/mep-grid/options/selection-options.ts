export interface DxSelectionOptions {
  mode: 'multiple' | 'single' | 'none';
  showCheckBoxesMode: 'always' | 'none' | 'onClick' | 'onLongTap';
}

export const defaultSelectionOptions: DxSelectionOptions = {
  mode: 'single',
  showCheckBoxesMode: 'none'
};

export const createSelectionOptions = (options?: Partial<DxSelectionOptions>): DxSelectionOptions => {
  return { ...defaultSelectionOptions, ...options };
};
