import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import {
  createCustomSave,
  createCustomLoad,
  createLocalStorageSave,
  createLocalStorageLoad,
  GridStateStoringOptions,
  GridLocalStorageOptions,
} from './state-storing-helpers';

describe('state-storing-helpers', () => {
  describe('createCustomSave', () => {
    let mockUserSettingsApi: jest.Mocked<UserSettingsApi>;
    let options: GridStateStoringOptions;

    beforeEach(() => {
      mockUserSettingsApi = {
        updateUserSettings: jest.fn(),
        userSettings: jest.fn(),
      } as any;

      options = {
        userSettingsApi: mockUserSettingsApi,
        storageKey: 'testGrid',
      };
    });

    it('should save only columns by default', () => {
      const customSave = createCustomSave(options);
      const state = {
        columns: [
          { dataField: 'name', visibleIndex: 0, visible: true, width: 100 },
          { dataField: 'age', visibleIndex: 1, visible: false, width: 50 },
        ],
        filterValues: ['test'],
        filterPanel: { filterEnabled: true },
        selectedRowKeys: [1, 2, 3],
        searchText: 'search',
        pageIndex: 5,
      };

      customSave(state);

      expect(mockUserSettingsApi.updateUserSettings).toHaveBeenCalledWith('testGrid', {
        columns: [
          { dataField: 'name', visibleIndex: 0, visible: true, width: 100 },
          { dataField: 'age', visibleIndex: 1, visible: false, width: 50 },
        ],
      });
      expect(state.selectedRowKeys).toBeUndefined();
      expect(state.searchText).toBeUndefined();
      expect(state.pageIndex).toBeUndefined();
    });

    it('should save columns and filterValues when specified', () => {
      options.stateParts = ['columns', 'filterValues'];
      const customSave = createCustomSave(options);
      const state = {
        columns: [{ dataField: 'name', visibleIndex: 0, visible: true, width: 100 }],
        filterValues: ['test', 'filter'],
        filterPanel: { filterEnabled: true },
      };

      customSave(state);

      expect(mockUserSettingsApi.updateUserSettings).toHaveBeenCalledWith('testGrid', {
        columns: [{ dataField: 'name', visibleIndex: 0, visible: true, width: 100 }],
        filterValues: ['test', 'filter'],
      });
    });

    it('should save all specified parts: columns, filterValues, and filterPanel', () => {
      options.stateParts = ['columns', 'filterValues', 'filterPanel'];
      const customSave = createCustomSave(options);
      const state = {
        columns: [{ dataField: 'name', visibleIndex: 0, visible: true, width: 100 }],
        filterValues: ['test'],
        filterPanel: { filterEnabled: true, text: 'filter text' },
      };

      customSave(state);

      expect(mockUserSettingsApi.updateUserSettings).toHaveBeenCalledWith('testGrid', {
        columns: [{ dataField: 'name', visibleIndex: 0, visible: true, width: 100 }],
        filterValues: ['test'],
        filterPanel: { filterEnabled: true, text: 'filter text' },
      });
    });

    it('should not include filterValues if not present in state', () => {
      options.stateParts = ['columns', 'filterValues'];
      const customSave = createCustomSave(options);
      const state = {
        columns: [{ dataField: 'name', visibleIndex: 0, visible: true, width: 100 }],
      };

      customSave(state);

      expect(mockUserSettingsApi.updateUserSettings).toHaveBeenCalledWith('testGrid', {
        columns: [{ dataField: 'name', visibleIndex: 0, visible: true, width: 100 }],
      });
    });

    it('should not include filterPanel if not present in state', () => {
      options.stateParts = ['columns', 'filterPanel'];
      const customSave = createCustomSave(options);
      const state = {
        columns: [{ dataField: 'name', visibleIndex: 0, visible: true, width: 100 }],
      };

      customSave(state);

      expect(mockUserSettingsApi.updateUserSettings).toHaveBeenCalledWith('testGrid', {
        columns: [{ dataField: 'name', visibleIndex: 0, visible: true, width: 100 }],
      });
    });

    it('should handle empty columns array', () => {
      const customSave = createCustomSave(options);
      const state = {
        columns: [],
      };

      customSave(state);

      expect(mockUserSettingsApi.updateUserSettings).toHaveBeenCalledWith('testGrid', {
        columns: [],
      });
    });

    it('should always delete transient properties', () => {
      const customSave = createCustomSave(options);
      const state = {
        columns: [{ dataField: 'name', visibleIndex: 0, visible: true, width: 100 }],
        selectedRowKeys: [1, 2],
        searchText: 'search term',
        pageIndex: 10,
      };

      customSave(state);

      expect(state.selectedRowKeys).toBeUndefined();
      expect(state.searchText).toBeUndefined();
      expect(state.pageIndex).toBeUndefined();
    });
  });

  describe('createCustomLoad', () => {
    let mockUserSettingsApi: jest.Mocked<UserSettingsApi>;
    let options: GridStateStoringOptions;

    beforeEach(() => {
      mockUserSettingsApi = {
        updateUserSettings: jest.fn(),
        userSettings: jest.fn(),
      } as any;

      options = {
        userSettingsApi: mockUserSettingsApi,
        storageKey: 'testGrid',
      };
    });

    it('should load saved state from user settings', () => {
      const savedState = {
        columns: [{ dataField: 'name', visibleIndex: 0, visible: true, width: 100 }],
      };
      mockUserSettingsApi.userSettings.mockReturnValue({ testGrid: savedState } as any);

      const customLoad = createCustomLoad(options);
      const result = customLoad();

      expect(result).toEqual(savedState);
      expect(mockUserSettingsApi.userSettings).toHaveBeenCalled();
    });

    it('should return undefined if no saved state exists', () => {
      mockUserSettingsApi.userSettings.mockReturnValue({} as any);

      const customLoad = createCustomLoad(options);
      const result = customLoad();

      expect(result).toBeUndefined();
    });

     it('should return undefined if userSettings returns null and columns not specified', () => {
      mockUserSettingsApi.userSettings.mockReturnValue(null as any);

      const customLoad = createCustomLoad(options);
      const result = customLoad();

      expect(result).toBeUndefined();
    });

    it('should return undefined if userSettings returns null and columns specified', () => {
      mockUserSettingsApi.userSettings.mockReturnValue(null as any);

      const customLoad = createCustomLoad(options, []);
      const result = customLoad();

      expect(result).toBeUndefined();
    });

    it('should return undefined if column count does not match (simple columns)', () => {
      const savedState = {
        columns: [
          { dataField: 'name', visibleIndex: 0, visible: true, width: 100 },
          { dataField: 'age', visibleIndex: 1, visible: false, width: 50 },
        ],
      };
      mockUserSettingsApi.userSettings.mockReturnValue({ testGrid: savedState } as any);

      const providedColumns = [{ dataField: 'name' }, { dataField: 'age' }, { dataField: 'email' }];
      const customLoad = createCustomLoad(options, providedColumns);
      const result = customLoad();

      expect(result).toBeUndefined();
    });

    it('should return state if column count matches (simple columns)', () => {
      const savedState = {
        columns: [
          { dataField: 'name', visibleIndex: 0, visible: true, width: 100 },
          { dataField: 'age', visibleIndex: 1, visible: false, width: 50 },
        ],
      };
      mockUserSettingsApi.userSettings.mockReturnValue({ testGrid: savedState } as any);

      const providedColumns = [{ dataField: 'name' }, { dataField: 'age' }];
      const customLoad = createCustomLoad(options, providedColumns);
      const result = customLoad();

      expect(result).toEqual(savedState);
    });

    it('should handle columns with sub-columns and return undefined if count does not match', () => {
      const savedState = {
        columns: [
          { dataField: 'name' },
          { dataField: 'address' },
          { dataField: 'street' },
          { dataField: 'city' },
        ],
      };
      mockUserSettingsApi.userSettings.mockReturnValue({ testGrid: savedState } as any);

      const providedColumns = [
        { dataField: 'name' },
        {
          dataField: 'address',
          columns: [{ dataField: 'street' }, { dataField: 'city' }, { dataField: 'zip' }],
        },
      ];
      const customLoad = createCustomLoad(options, providedColumns);
      const result = customLoad();

      expect(result).toBeUndefined();
    });

    it('should handle columns with sub-columns and return state if count matches', () => {
      const savedState = {
        columns: [
          { dataField: 'name' },
          { dataField: 'address' },
          { dataField: 'street' },
          { dataField: 'city' },
        ],
      };
      mockUserSettingsApi.userSettings.mockReturnValue({ testGrid: savedState } as any);

      const providedColumns = [
        { dataField: 'name' },
        {
          dataField: 'address',
          columns: [{ dataField: 'street' }, { dataField: 'city' }],
        },
      ];
      const customLoad = createCustomLoad(options, providedColumns);
      const result = customLoad();

      expect(result).toEqual(savedState);
    });

    it('should handle nested sub-columns correctly', () => {
      const savedState = {
        columns: [
          { dataField: 'name' },
          { dataField: 'location' },
          { dataField: 'address' },
          { dataField: 'street' },
          { dataField: 'city' },
          { dataField: 'zip' },
        ],
      };
      mockUserSettingsApi.userSettings.mockReturnValue({ testGrid: savedState } as any);

      const providedColumns = [
        { dataField: 'name' },
        {
          dataField: 'location',
          columns: [
            {
              dataField: 'address',
              columns: [{ dataField: 'street' }, { dataField: 'city' }],
            },
            { dataField: 'zip' },
          ],
        },
      ];
      const customLoad = createCustomLoad(options, providedColumns);
      const result = customLoad();

      expect(result).toEqual(savedState);
    });

    it('should return state when columns parameter is not provided', () => {
      const savedState = {
        columns: [{ dataField: 'name', visibleIndex: 0, visible: true, width: 100 }],
      };
      mockUserSettingsApi.userSettings.mockReturnValue({ testGrid: savedState } as any);

      const customLoad = createCustomLoad(options);
      const result = customLoad();

      expect(result).toEqual(savedState);
    });
  });

  describe('createLocalStorageSave', () => {
    let options: GridLocalStorageOptions;

    beforeEach(() => {
      options = {
        storageKey: 'testGridLocal',
      };
      localStorage.clear();
      jest.clearAllMocks();
    });

    it('should save state to localStorage and empty selectedRowKeys', () => {
      const customSave = createLocalStorageSave(options);
      const state = {
        columns: [{ dataField: 'name', visibleIndex: 0, visible: true, width: 100 }],
        selectedRowKeys: [1, 2, 3],
        pageIndex: 5,
      };

      customSave(state);

      const savedState = JSON.parse(localStorage.getItem('testGridLocal')!);
      expect(savedState.columns).toEqual(state.columns);
      expect(savedState.selectedRowKeys).toEqual([]);
      expect(savedState.pageIndex).toEqual(5);
    });

    it('should save complete state to localStorage', () => {
      const customSave = createLocalStorageSave(options);
      const state = {
        columns: [
          { dataField: 'name', visibleIndex: 0, visible: true, width: 100 },
          { dataField: 'age', visibleIndex: 1, visible: false, width: 50 },
        ],
        filterValues: ['test'],
        filterPanel: { filterEnabled: true },
        selectedRowKeys: [1],
      };

      customSave(state);

      const savedState = JSON.parse(localStorage.getItem('testGridLocal')!);
      expect(savedState.columns).toEqual(state.columns);
      expect(savedState.filterValues).toEqual(state.filterValues);
      expect(savedState.filterPanel).toEqual(state.filterPanel);
      expect(savedState.selectedRowKeys).toEqual([]);
    });
  });

  describe('createLocalStorageLoad', () => {
    let options: GridLocalStorageOptions;

    beforeEach(() => {
      options = {
        storageKey: 'testGridLocal',
      };
      localStorage.clear();
      jest.clearAllMocks();
    });

    it('should load state from localStorage', () => {
      const state = {
        columns: [{ dataField: 'name', visibleIndex: 0, visible: true, width: 100 }],
        filterValues: ['test'],
      };
      localStorage.setItem('testGridLocal', JSON.stringify(state));

      const customLoad = createLocalStorageLoad(options);
      const result = customLoad();

      expect(result).toEqual(state);
    });

    it('should delete pageIndex from loaded state', () => {
      const state = {
        columns: [{ dataField: 'name', visibleIndex: 0, visible: true, width: 100 }],
        pageIndex: 5,
      };
      localStorage.setItem('testGridLocal', JSON.stringify(state));

      const customLoad = createLocalStorageLoad(options);
      const result = customLoad();

      expect(result.pageIndex).toBeUndefined();
      expect(result.columns).toEqual(state.columns);
    });

    it('should delete pageSize when deletePageSize option is true', () => {
      options.deletePageSize = true;
      const state = {
        columns: [{ dataField: 'name', visibleIndex: 0, visible: true, width: 100 }],
        pageSize: 50,
        pageIndex: 5,
      };
      localStorage.setItem('testGridLocal', JSON.stringify(state));

      const customLoad = createLocalStorageLoad(options);
      const result = customLoad();

      expect(result.pageSize).toBeUndefined();
      expect(result.pageIndex).toBeUndefined();
      expect(result.columns).toEqual(state.columns);
    });

    it('should not delete pageSize when deletePageSize option is false', () => {
      options.deletePageSize = false;
      const state = {
        columns: [{ dataField: 'name', visibleIndex: 0, visible: true, width: 100 }],
        pageSize: 50,
      };
      localStorage.setItem('testGridLocal', JSON.stringify(state));

      const customLoad = createLocalStorageLoad(options);
      const result = customLoad();

      expect(result.pageSize).toEqual(50);
      expect(result.columns).toEqual(state.columns);
    });

    it('should return parsed state when localStorage is empty', () => {
      const customLoad = createLocalStorageLoad(options);
      const result = customLoad();

      expect(result).toBeNull();
    });

    it('should handle non-object state gracefully', () => {
      localStorage.setItem('testGridLocal', JSON.stringify('string value'));

      const customLoad = createLocalStorageLoad(options);
      const result = customLoad();

      expect(result).toEqual('string value');
    });

    it('should handle array state gracefully', () => {
      localStorage.setItem('testGridLocal', JSON.stringify([1, 2, 3]));

      const customLoad = createLocalStorageLoad(options);
      const result = customLoad();

      expect(result).toEqual([1, 2, 3]);
    });
  });
});
