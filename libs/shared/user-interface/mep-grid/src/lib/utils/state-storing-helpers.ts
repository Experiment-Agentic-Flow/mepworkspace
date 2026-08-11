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
  /** Delete filter values to prevent filter persistence */
  deleteFilterValues?: boolean;
}

/**
 * Creates customSave function for grid state storing with UserSettingsApi
 * @param options Configuration for state storing
 * @returns Function to save grid state to user settings
 * @remarks
 *  This will be removed (from mep-grid) in the very near future as it violates the responsibilities of this shared UI library.
 *  Saving preferences should be scoped to consumers of mep-grid not by mep-grid itself. Additionally, the implementation is dependent
 *  on the UserSettingsApi which is not a dependency that wants to be introduced into this library. We can create an opinionated re-usable helper
 *  elsewhere in the workspace that can be passed to mep-grid instead.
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
        ...(col.groupIndex !== undefined && { groupIndex: col.groupIndex }),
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
 * Recursively extracts dataField from columns and their sub-columns
 * @param columns Array of columns to extract dataFields from
 * @returns Array of dataField
 */
function extractDataFields(columns: any[]) {
  const dataFields: string[] = [];

  for (const col of columns) {
    dataFields.push(col.dataField);

    // Recursively process sub-columns if they exist
    if (col.columns && Array.isArray(col.columns)) {
      dataFields.push(...extractDataFields(col.columns));
    }
  }

  return dataFields;
}

/**
 * Creates customLoad function for grid state storing with UserSettingsApi
 * @param options Configuration for state storing
 * @returns Function to load grid state from user settings
 */
export function createCustomLoad(options: GridStateStoringOptions, columns?: any[]) {
  return () => {
    {
      const userSettings = options.userSettingsApi.userSettings()?.[options.storageKey];

      if (columns && extractDataFields(columns).length !== userSettings?.columns?.length) {
        return undefined;
      }

      return userSettings;
    }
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
    if (options.deleteFilterValues) {
      stripFilterValues(state);
    }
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
    // Delete filter values to prevent filter persistence across navigation and login/logout
    if (options.deleteFilterValues) {
      stripFilterValues(state);
    }
    return state;
  };
}

/**
 * Removes all filter-related state from a grid state object.
 * Clears top-level filterValues and filterPanel, and strips filterValue,
 * filterValues, and selectedFilterOperation from each column.
 */
function stripFilterValues(state: any): void {
  delete state.filterValues;
  delete state.filterPanel;
  if (Array.isArray(state.columns)) {
    state.columns.forEach((col: any) => {
      delete col.filterValue;
      delete col.filterValues;
      delete col.selectedFilterOperation;
    });
  }
}
