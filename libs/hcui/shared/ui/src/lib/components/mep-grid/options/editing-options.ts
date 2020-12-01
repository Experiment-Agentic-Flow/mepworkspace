export interface DxEditingOptions {
  allowAdding: boolean;
  allowDeleting: boolean;
  allowUpdating: boolean;
  mode: 'batch' | 'cell' | 'row' | ' form' | 'popup';
  texts: {
    confirmDeleteMessage: string;
  };
  useIcons: boolean;
}

export const defaultEditingOptions: DxEditingOptions = {
  allowAdding: true,
  allowDeleting: true,
  allowUpdating: true,
  mode: 'row',
  texts: {
    confirmDeleteMessage: null
  },
  useIcons: true
};


export const createEditingOptions = (options?: Partial<DxEditingOptions>): DxEditingOptions => {
  return { ...defaultEditingOptions, ...options };
};