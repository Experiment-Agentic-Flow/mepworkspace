export interface dxStateStoringOptions {
  customLoad?: () => Promise<any>;
  customSave?: (state: any) => void;
  enabled?: boolean,
  savingTimeout?: number,
  storageKey?: string,
  type?: 'custom' | 'localStorage' | 'sessionStorage'
}

export const defaultStateStoreOptions: dxStateStoringOptions = {
  customLoad: undefined,
  customSave: undefined,
  enabled: true,
  storageKey: undefined,
  type: 'custom',
  savingTimeout: 2000
}

/**
 * Create default storage options for the MEP Grid.
 * @praram options: Grid storage Options. Overlapping options will override their defaults.
 **/
export const createStateStoreOptions = (options?: Partial<dxStateStoringOptions>): dxStateStoringOptions => {
  return { ...defaultStateStoreOptions, ...options };
};