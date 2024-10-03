import { Action } from '@ngrx/store';
import { initialState, searchReducer } from '@hcworkspace/vendorweb3d/search/data-access';
import * as SearchActions from './search.actions';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { MaterialSchedule } from 'libs/vendorweb3d/search/model/src/lib/models/schedule.model';
import {
  MOCK_PRODUCTS,
  PRODUCTS_EMPTY_STATE,
  MOCK_START_INDEX,
  MOCK_RECORD_COUNT,
  MOCK_SEARCH_KEY,
  ProductFile,
} from '@hcworkspace/vendorweb3d/shared/model';
import { FILTER_INITIAL_STATE, GRID_COLUMN_COUNT_THREE } from '@hcworkspace/vendorweb3d/search/model';

describe('Search Reducer', () => {
  const mockTreeDataResponse: TreeNode[] = [
    {
      folders: [
        {
          folders: [
            {
              folders: [],
              name: 'Stainless Steel',
              schedules: [
                {
                  id: '65299b4d043e3eaadcf1a6a6',
                  name: 'Pressure',
                  path: '.\\Imperial\\Accessories\\ABB\\SS Pressure Transmitter Thrd\\Stainless Steel\\Pressure',
                },
              ],
            },
          ],
          name: 'SS Pressure Transmitter Thrd',
          schedules: null,
        },
      ],
      name: 'ABB',
      schedules: null,
    },
  ];

  const mockEmptyTreeDataResponse: TreeNode[] = [];

  const mockSchedule: MaterialSchedule = {
    data: {
      id: '1',
      name: 'Steel',
      path: 'ABB\\Steel',
      fittings: [
        {
          fittingEntryId: '',
          fittingIDNumber: '',
          imageBase64: '',
          longDescription: '',
        },
      ],
    },
  };

  it('should return the initial state', () => {
    const action = {} as Action;
    const result = searchReducer(
      {
        treeData: [],
        schedule: null,
        selectedSchedule: { path: '', id: '' },
        toggleTreeView: false,
        products: PRODUCTS_EMPTY_STATE,
        filters: FILTER_INITIAL_STATE,
        gridColumnCount: GRID_COLUMN_COUNT_THREE,
        downloadsList: [],
        hideRouteFolderPopup: false,
      },
      action
    );

    expect(result).toStrictEqual(initialState);
  });

  describe('Projects Effects Init', () => {
    it('should reset state for missing or null keys to initial state', () => {
      const initialStateWithMissingKeys = {
        ...initialState,
        products: null,
      };

      const action = SearchActions.projectsEffectsInit();
      const result = searchReducer(initialStateWithMissingKeys, action);

      expect(result.products).toEqual(initialState.products);
      expect(result).toEqual(initialState);
    });
  });

  describe('Load Tree Data Success', () => {
    it('should set tree data with nodes result', () => {
      const action = SearchActions.loadTreeDataSuccess({
        nodes: mockTreeDataResponse,
      });

      const newState = searchReducer(initialState, action);
      expect(newState.treeData).toEqual(mockTreeDataResponse);
    });

    it('should set tree data to an empty array if no nodes are returned', () => {
      const action = SearchActions.loadTreeDataSuccess({
        nodes: mockEmptyTreeDataResponse,
      });

      const newState = searchReducer(initialState, action);
      expect(newState.treeData).toEqual([]);
    });

    it('should handle unexpected node format', () => {
      const action = SearchActions.loadTreeDataSuccess({
        nodes: [{ unexpected: 'data' }] as unknown as TreeNode[],
      });

      const newState = searchReducer(initialState, action);
      expect(newState.treeData).toEqual([{ unexpected: 'data' }] as unknown as TreeNode[]);
    });
  });

  describe('Load Material Schedule Success', () => {
    it('should update the state with the loaded material schedule', () => {
      const action = SearchActions.loadMaterialScheduleSuccess({ schedule: mockSchedule });

      const newState = searchReducer(initialState, action);
      expect(newState.schedule).toEqual(mockSchedule);
    });

    it('should handle null schedule', () => {
      const action = SearchActions.loadMaterialScheduleSuccess({ schedule: null });

      const newState = searchReducer(initialState, action);
      expect(newState.schedule).toBeNull();
    });
  });

  describe('Select Schedule', () => {
    it('should update the selected schedule in the state', () => {
      const mockSelectedSchedule = { path: 'testPath', id: 'testId' };
      const action = SearchActions.selectSchedule({ selectedSchedule: mockSelectedSchedule });

      const result = searchReducer(initialState, action);

      expect(result.selectedSchedule).toEqual(mockSelectedSchedule);
    });
  });

  describe('Toggle Tree View', () => {
    it('should update the state with the new toggleTreeView value', () => {
      const action = SearchActions.toggleTreeView({ toggleTreeView: false });

      const newState = searchReducer(initialState, action);
      expect(newState.toggleTreeView).toEqual(false);
    });

    it('should handle toggleTreeView being set to its initial value', () => {
      const action = SearchActions.toggleTreeView({ toggleTreeView: true });

      const newState = searchReducer(initialState, action);
      expect(newState.toggleTreeView).toEqual(true);
    });

    it('should clear toggleTreeView when reset action was called', () => {
      const action = SearchActions.resetToggleTreeView();

      const originalState = { ...initialState, toggleTreeView: false };
      const result = searchReducer(originalState, action);

      expect(result.toggleTreeView).toEqual(initialState.toggleTreeView);
    });
  });

  describe('Load Products Success', () => {
    it('should update the state with the loaded products', () => {
      const action = SearchActions.loadProductsSuccess({
        products: MOCK_PRODUCTS,
        startIndex: MOCK_START_INDEX,
        recordCount: MOCK_RECORD_COUNT,
        searchWords: MOCK_SEARCH_KEY,
      });

      const newState = searchReducer(initialState, action);
      expect(newState.products.items).toEqual(MOCK_PRODUCTS);
    });

    it('should handle empty array value', () => {
      const action = SearchActions.loadProductsSuccess({
        products: [],
        startIndex: MOCK_START_INDEX,
        recordCount: MOCK_RECORD_COUNT,
        searchWords: MOCK_SEARCH_KEY,
      });

      const newState = searchReducer(initialState, action);
      expect(newState.products.items).toEqual([]);
    });
  });

  describe('Load Products', () => {
    it('should update the state with the load products', () => {
      const action = SearchActions.loadProducts({
        startIndex: MOCK_START_INDEX,
        recordCount: MOCK_RECORD_COUNT,
        searchWords: MOCK_SEARCH_KEY,
      });

      const newState = searchReducer(initialState, action);

      expect(newState.products.loading).toBeTruthy();
    });

    it('should handle empty array value', () => {
      const action = SearchActions.loadProductsSuccess({
        products: [],
        startIndex: MOCK_START_INDEX,
        recordCount: MOCK_RECORD_COUNT,
        searchWords: MOCK_SEARCH_KEY,
      });

      const newState = searchReducer(initialState, action);

      expect(newState.products.items).toEqual([]);
    });
  });

  describe('Load Products Failure', () => {
    it('should set products loading to false', () => {
      const errorMessage = 'Error loading products';
      const action = SearchActions.loadProductsFailure({ errorMessage });
      const result = searchReducer(initialState, action);

      expect(result.products.loading).toBeFalsy();
    });
  });

  describe('Clear Search Results', () => {
    it('should clear search results when clearSearchResults action was called', () => {
      const action = SearchActions.clearSearchResults();

      const originalState = {
        ...initialState,
        products: {
          items: [1, 2] as any,
          searchWords: 'test',
          startIndex: 10,
          recordCount: 100,
          loading: false,
        },
      };

      const result = searchReducer(originalState, action);

      expect(result.products).toEqual(initialState.products);
    });
  });

  describe('Set GridColumnCount', () => {
    it('should set column count', () => {
      const action = SearchActions.setGridColumnCount({
        count: GRID_COLUMN_COUNT_THREE,
      });

      const result = searchReducer(initialState, action);

      expect(result.gridColumnCount).toEqual(GRID_COLUMN_COUNT_THREE);
    });

    it('should set null column count', () => {
      const action = SearchActions.setGridColumnCount({ count: null });
      const result = searchReducer(initialState, action);
      expect(result.gridColumnCount).toBeNull();
    });
  });

  describe('Add Downloads', () => {
    it('should add product files to downloadsList', () => {
      const productFiles: ProductFile[] = [
        { id: 1, fileName: 'file1', fileType: '', size: '60' },
        { id: 2, fileName: 'file2', fileType: '', size: '60' },
      ];

      const action = SearchActions.addDownloads({ productFiles });
      const newState = searchReducer(initialState, action);

      expect(newState.downloadsList).toEqual(productFiles);
    });
  });

  describe('Remove Download', () => {
    it('should remove a product file from downloadsList', () => {
      const initialDownloadsList: ProductFile[] = [
        { id: 1, fileName: 'file1', fileType: '', size: '60' },
        { id: 2, fileName: 'file2', fileType: '', size: '60' },
      ];
      const stateWithDownloads = {
        ...initialState,
        downloadsList: initialDownloadsList,
      };

      const productFileId = 1;
      const action = SearchActions.removeDownload({ productFileId });
      const newState = searchReducer(stateWithDownloads, action);

      expect(newState.downloadsList).toEqual([{ id: 2, fileName: 'file2', fileType: '', size: '60' }]);
    });

    it('should not change downloadsList if the productFileId does not exist', () => {
      const initialDownloadsList: ProductFile[] = [{ id: 1, fileName: 'file1', fileType: '', size: '60' }];
      const stateWithDownloads = {
        ...initialState,
        downloadsList: initialDownloadsList,
      };

      const productFileId = 3;
      const action = SearchActions.removeDownload({ productFileId });
      const newState = searchReducer(stateWithDownloads, action);

      expect(newState.downloadsList).toEqual(initialDownloadsList);
    });
  });

  describe('Clear Downloads List', () => {
    it('should clear the downloadsList', () => {
      const initialDownloadsList: ProductFile[] = [{ id: 1, fileName: 'file1', fileType: '', size: '60' }];
      const stateWithDownloads = {
        ...initialState,
        downloadsList: initialDownloadsList,
      };

      const action = SearchActions.clearDownloadsList();
      const newState = searchReducer(stateWithDownloads, action);

      expect(newState.downloadsList).toEqual([]);
    });
  });

  describe('Set Filters', () => {
    it('should set filters', () => {
      const action = SearchActions.setFilters({
        filters: FILTER_INITIAL_STATE,
      });

      const result = searchReducer(initialState, action);

      expect(result.filters).toEqual(FILTER_INITIAL_STATE);
    });

    it('should set null column count', () => {
      const action = SearchActions.setFilters({ filters: null });
      const result = searchReducer(initialState, action);
      expect(result.filters).toBeNull();
    });
  });

  describe('Set Hide Route Folder Popup', () => {
    it('should set hide route folder popup', () => {
      const action = SearchActions.setHideRouteFolderPopup({
        value: true,
      });

      const result = searchReducer(initialState, action);

      expect(result.hideRouteFolderPopup).toEqual(true);
    });

    it('should set null value', () => {
      const action = SearchActions.setHideRouteFolderPopup({ value: null });
      const result = searchReducer(initialState, action);
      expect(result.hideRouteFolderPopup).toBeNull();
    });
  });
});
