export interface DxStateStoreOptions {
    customLoad:() => Promise<any>;
    customSave:(state: any) => void;
    enabled:boolean,
    savingTimeout:number,
    storageKey:string,
    type: 'custom' | 'localStorage' | 'sessionStorage'

  }
  export const defaultStateStoreOptions: DxStateStoreOptions = {
    customLoad: undefined,
    customSave: undefined,
    enabled: true,
    storageKey:undefined,
    type: 'custom',
    savingTimeout:2000
  }
  
  /**
   * Create default scrolling options for the MEP Grid.
   * @praram options: Grid scroll Options. Overlapping options will override their defaults.
   **/
  export const createStateStoreOptions = (options?: Partial<DxStateStoreOptions>): DxStateStoreOptions => {
    return { ...defaultStateStoreOptions, ...options };
  };