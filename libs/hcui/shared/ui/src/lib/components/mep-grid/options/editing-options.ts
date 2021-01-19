export interface DxEditingOptions {
  allowAdding: boolean;
  allowDeleting: boolean;
  allowUpdating: boolean;
  mode: 'batch' | 'cell' | 'row' | ' form' | 'popup';
  texts: {
    confirmDeleteMessage: string;
  };
  useIcons: boolean;
  selectTextOnEditStart: boolean
}

export const defaultEditingOptions: DxEditingOptions = {
  allowAdding: false,
  allowDeleting: false,
  allowUpdating: true,
  mode: 'row',
  texts: {
    confirmDeleteMessage: null
  },
  useIcons: true,
  selectTextOnEditStart: true
};

/**
 * Create default editing options for the MEP Grid.
 * @praram options: Grid Editing Options. Overlapping options will override their defaults.
 **/
export const createEditingOptions = (options?: Partial<DxEditingOptions>): DxEditingOptions => {
  return { ...defaultEditingOptions, ...options };
};