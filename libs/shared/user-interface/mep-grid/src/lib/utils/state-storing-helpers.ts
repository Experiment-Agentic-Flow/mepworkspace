import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';

export interface GridStateStoringOptions {
  userSettingsApi: UserSettingsApi;
  storageKey: string;
  /** What to store: default is ['columns'] */
  stateParts?: ('columns' | 'filterValues' | 'filterPanel')[];
}

export interface GridLocalStorageOptions {
  storageKey: string;
  /** Delete pageSize in addition to pageIndex */
  deletePageSize?: boolean;
}

/**
 * Creates customSave function for grid state storing with UserSettingsApi
 * @param options Configuration for state storing
 * @returns Function to save grid state to user settings
 */
export function createCustomSave(options: GridStateStoringOptions) {
  return (state: any) => {
    const settingsToStore: any = {};

    const parts = options.stateParts ?? ['columns'];

    if (parts.includes('columns')) {
      settingsToStore.columns = state.columns?.map((col: any) => ({
        dataField: col.dataField,
        visibleIndex: col.visibleIndex,
        visible: col.visible,
        width: col.width,
      }));
    }

    if (parts.includes('filterValues') && state.filterValues) {
      settingsToStore.filterValues = state.filterValues;
    }

    if (parts.includes('filterPanel') && state.filterPanel) {
      settingsToStore.filterPanel = state.filterPanel;
    }

    // Never store these transient properties
    delete state.selectedRowKeys;
    delete state.searchText;
    delete state.pageIndex;

    options.userSettingsApi.updateUserSettings(options.storageKey, settingsToStore);
  };
}

/**
 * Creates customLoad function for grid state storing with UserSettingsApi
 * @param options Configuration for state storing
 * @returns Function to load grid state from user settings
 */
export function createCustomLoad(options: GridStateStoringOptions) {
  return () => {
    return options.userSettingsApi.userSettings()?.[options.storageKey];
  };
}

/**
 * Creates customSave function for grid state storing with localStorage
 * @param options Configuration for state storing
 * @returns Function to save grid state to localStorage
 */
export function createLocalStorageSave(options: GridLocalStorageOptions) {
  return (state: any) => {
    // Empties selected row keys before state is saved
    state.selectedRowKeys = [];
    localStorage.setItem(options.storageKey, JSON.stringify(state));
  };
}

/**
 * Creates customLoad function for grid state storing with localStorage
 * @param options Configuration for state storing
 * @returns Function to load grid state from localStorage
 */
export function createLocalStorageLoad(options: GridLocalStorageOptions) {
  return () => {
    const storedState = localStorage.getItem(options.storageKey);
    const state = JSON.parse(storedState);
    if (!state || typeof state !== 'object') {
      return state;
    }
    // Delete pageIndex for users that have it stored already to avoid issues with pagination
    if ('pageIndex' in state) {
      delete state.pageIndex;
    }
    // Delete pageSize to ensure it uses the default value from the grid options
    if (options.deletePageSize && 'pageSize' in state) {
      delete state.pageSize;
    }
    return state;
  };
}
