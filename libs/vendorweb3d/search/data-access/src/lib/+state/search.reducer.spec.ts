import { Action } from '@ngrx/store';
import { initialState, searchReducer, Vendorweb3dSearchState } from '@hcworkspace/vendorweb3d/search/data-access';
import * as SearchActions from './search.actions';
import {
  MOCK_PRODUCTS,
  PRODUCTS_EMPTY_STATE,
  ProductDetailsFile,
  PRODUCTS_PAGINATED_OBJECT,
  PRODUCT_MOCK,
  DOWNLOAD_HISTORY_PAGINATED_OBJECT,
  DOWNLOAD_HISTORY_EMPTY_STATE,
  MOCK_DOWNLOAD_FILES,
} from '@hcworkspace/vendorweb3d/shared/model';
import {
  MOCK_TREE_DATA_RESPONSE,
  TreeNode,
  FILTER_INITIAL_STATE,
  FILTERS_DATA_MOCK,
  GRID_COLUMN_COUNT_THREE,
  SearchLoadTypes,
} from '@hcworkspace/vendorweb3d/search/model';

describe('Search Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = searchReducer(
      {
        treeData: [],
        selectedSchedule: { path: '', schedulePath: '' },
        toggleTreeView: false,
        products: PRODUCTS_EMPTY_STATE,
        filtersState: FILTER_INITIAL_STATE,
        filtersData: null,
        gridColumnCount: GRID_COLUMN_COUNT_THREE,
        downloadsList: [],
        downloadHistory: DOWNLOAD_HISTORY_EMPTY_STATE,
        downloadFiles: [],
        downloadCSV: null,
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
        nodes: MOCK_TREE_DATA_RESPONSE,
      });

      const newState = searchReducer(initialState, action);
      expect(newState.treeData).toEqual(MOCK_TREE_DATA_RESPONSE);
    });

    it('should set tree data to an empty array if no nodes are returned', () => {
      const action = SearchActions.loadTreeDataSuccess({
        nodes: [],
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

  describe('Select Schedule', () => {
    it('should update the selected schedule in the state', () => {
      const mockSelectedSchedule = { path: 'testPath', schedulePath: 'abb\\pressure' };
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
    it('should update the state with the loaded products using new mode', () => {
      const action = SearchActions.loadProductsSuccess({
        products: PRODUCTS_PAGINATED_OBJECT,
        mode: SearchLoadTypes.New,
      });

      const newState = searchReducer(initialState, action);
      expect(newState.products.items).toEqual(MOCK_PRODUCTS);
    });

    it('should update the state with the loaded products using next mode', () => {
      const initialStateNew: Vendorweb3dSearchState = {
        ...initialState,
        products: {
          items: [PRODUCT_MOCK],
          itemCount: null,
          totalPages: null,
          totalItems: null,
          pageNumber: null,
          pageSize: null,
          loading: false,
        },
      };

      const action = SearchActions.loadProductsSuccess({
        products: PRODUCTS_PAGINATED_OBJECT,
        mode: SearchLoadTypes.Next,
      });

      const newState = searchReducer(initialStateNew, action);
      expect(newState.products.items).toEqual([PRODUCT_MOCK, ...MOCK_PRODUCTS]);
    });

    it('should handle empty array value using new mode', () => {
      const action = SearchActions.loadProductsSuccess({
        products: PRODUCTS_EMPTY_STATE,
        mode: SearchLoadTypes.New,
      });

      const newState = searchReducer(initialState, action);
      expect(newState.products.items).toEqual([]);
    });

    it('should handle empty array value using next mode', () => {
      const action = SearchActions.loadProductsSuccess({
        products: PRODUCTS_EMPTY_STATE,
        mode: SearchLoadTypes.Next,
      });

      const newState = searchReducer(initialState, action);
      expect(newState.products.items).toEqual([]);
    });
  });

  describe('Load Products', () => {
    it('should update the state with the load products', () => {
      const action = SearchActions.loadProducts({
        mode: SearchLoadTypes.New,
        searchWords: '',
        pageSize: 10,
        pageNumber: 1,
        filters: [],
      });

      const newState = searchReducer(initialState, action);

      expect(newState.products.loading).toBeTruthy();
    });

    it('should handle empty array value', () => {
      const action = SearchActions.loadProductsSuccess({
        products: PRODUCTS_EMPTY_STATE,
        mode: SearchLoadTypes.New,
      });

      const newState = searchReducer(initialState, action);

      expect(newState.products.items).toEqual([]);
    });

    it('should handle null products using new mode', () => {
      const action = SearchActions.loadProductsSuccess({
        products: null,
        mode: SearchLoadTypes.New,
      });

      const newState = searchReducer(initialState, action);
      expect(newState.products.items).toEqual([]);
    });

    it('should handle null products using next mode', () => {
      const action = SearchActions.loadProductsSuccess({
        products: null,
        mode: SearchLoadTypes.Next,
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
        products: PRODUCTS_PAGINATED_OBJECT,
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
      const productFiles: ProductDetailsFile[] = [
        { id: '1', fileName: 'file1', fileType: '', image: '', sizeInBytes: 60 },
        { id: '2', fileName: 'file2', fileType: '', image: '', sizeInBytes: 60 },
      ];

      const action = SearchActions.addDownloads({ productFiles });
      const newState = searchReducer(initialState, action);

      expect(newState.downloadsList).toEqual(productFiles);
    });
  });

  describe('Remove Download', () => {
    it('should remove a product file from downloadsList', () => {
      const initialDownloadsList: ProductDetailsFile[] = [
        { id: '1', fileName: 'file1', fileType: '', image: '', sizeInBytes: 60 },
        { id: '2', fileName: 'file2', fileType: '', image: '', sizeInBytes: 60 },
      ];
      const stateWithDownloads = {
        ...initialState,
        downloadsList: initialDownloadsList,
      };

      const productFileId = '1';
      const action = SearchActions.removeDownload({ productFileId });
      const newState = searchReducer(stateWithDownloads, action);

      expect(newState.downloadsList).toEqual([
        { id: '2', fileName: 'file2', fileType: '', image: '', sizeInBytes: 60 },
      ]);
    });

    it('should not change downloadsList if the productFileId does not exist', () => {
      const initialDownloadsList: ProductDetailsFile[] = [
        { id: '1', fileName: 'file1', fileType: '', image: '', sizeInBytes: 60 },
      ];
      const stateWithDownloads = {
        ...initialState,
        downloadsList: initialDownloadsList,
      };

      const productFileId = '3';
      const action = SearchActions.removeDownload({ productFileId });
      const newState = searchReducer(stateWithDownloads, action);

      expect(newState.downloadsList).toEqual(initialDownloadsList);
    });
  });

  describe('Clear Downloads List', () => {
    it('should clear the downloadsList', () => {
      const initialDownloadsList: ProductDetailsFile[] = [
        { id: '1', fileName: 'file1', fileType: '', image: '', sizeInBytes: 60 },
      ];
      const stateWithDownloads = {
        ...initialState,
        downloadsList: initialDownloadsList,
      };

      const action = SearchActions.clearDownloadsList();
      const newState = searchReducer(stateWithDownloads, action);

      expect(newState.downloadsList).toEqual([]);
    });
  });

  describe('Clear Download Files', () => {
    it('should clear the downloadFiles', () => {
      const stateWithDownloads = {
        ...initialState,
        downloadFiles: MOCK_DOWNLOAD_FILES,
      };

      const action = SearchActions.clearDownloadFiles();
      const newState = searchReducer(stateWithDownloads, action);

      expect(newState.downloadsList).toEqual([]);
    });
  });

  describe('Clear Download History', () => {
    it('should clear the downloadHistory', () => {
      const stateWithDownloads = {
        ...initialState,
        downloadHistory: DOWNLOAD_HISTORY_PAGINATED_OBJECT,
      };

      const action = SearchActions.clearDownloadsHistory();
      const newState = searchReducer(stateWithDownloads, action);

      expect(newState.downloadHistory).toEqual(DOWNLOAD_HISTORY_EMPTY_STATE);
    });
  });

  describe('Load Download Files Success', () => {
    it('should set download files', () => {
      const action = SearchActions.downloadFilesSuccess({
        downloadFiles: MOCK_DOWNLOAD_FILES,
      });

      const newState = searchReducer(initialState, action);
      expect(newState.downloadFiles).toEqual(MOCK_DOWNLOAD_FILES);
    });
  });

  describe('Set Filters State', () => {
    it('should set filters state', () => {
      const action = SearchActions.setFiltersState({
        filtersState: FILTER_INITIAL_STATE,
      });

      const result = searchReducer(initialState, action);

      expect(result.filtersState).toEqual(FILTER_INITIAL_STATE);
    });

    it('should set null column count', () => {
      const action = SearchActions.setFiltersState({ filtersState: null });
      const result = searchReducer(initialState, action);
      expect(result.filtersState).toBeNull();
    });
  });

  describe('Load Filters Data', () => {
    it('should update the state with the load filters data', () => {
      const action = SearchActions.loadFiltersDataSuccess({ filters: FILTERS_DATA_MOCK });
      const newState = searchReducer(initialState, action);
      expect(newState.filtersData.categories).toEqual(FILTERS_DATA_MOCK.categories);
    });

    it('should handle null value', () => {
      const action = SearchActions.loadFiltersDataSuccess({ filters: null });
      const newState = searchReducer(initialState, action);
      expect(newState.filtersData).toBeNull();
    });
  });

  describe('Load Download History', () => {
    it('should update the state with the load history', () => {
      const action = SearchActions.loadDownloadHistory({
        pageSize: 10,
        pageNumber: 1,
      });

      const newState = searchReducer(initialState, action);

      expect(newState.downloadHistory.loading).toBeTruthy();
    });

    it('should handle empty array value', () => {
      const action = SearchActions.loadDownloadHistorySuccess({
        downloadHistory: DOWNLOAD_HISTORY_EMPTY_STATE,
      });

      const newState = searchReducer(initialState, action);

      expect(newState.downloadHistory.items).toEqual([]);
    });
  });

  describe('Load Download History Success', () => {
    it('should set download history data with items when provided', () => {
      const action = SearchActions.loadDownloadHistorySuccess({
        downloadHistory: DOWNLOAD_HISTORY_PAGINATED_OBJECT,
      });

      const newState = searchReducer(initialState, action);
      expect(newState.downloadHistory).toEqual({
        ...DOWNLOAD_HISTORY_PAGINATED_OBJECT,
        loading: false,
      });
      expect(newState.downloadHistory.items).toEqual(DOWNLOAD_HISTORY_PAGINATED_OBJECT.items);
    });

    it('should set download history to an empty array if no items are provided', () => {
      const action = SearchActions.loadDownloadHistorySuccess({
        downloadHistory: { ...DOWNLOAD_HISTORY_PAGINATED_OBJECT, items: [] },
      });

      const newState = searchReducer(initialState, action);
      expect(newState.downloadHistory).toEqual({
        ...DOWNLOAD_HISTORY_PAGINATED_OBJECT,
        loading: false,
        items: [],
      });
    });

    it('should handle undefined items gracefully', () => {
      const action = SearchActions.loadDownloadHistorySuccess({
        downloadHistory: { ...DOWNLOAD_HISTORY_PAGINATED_OBJECT, items: undefined },
      });

      const newState = searchReducer(initialState, action);
      expect(newState.downloadHistory.items).toEqual([]);
      expect(newState.downloadHistory.loading).toBe(false);
    });
  });

  describe('Load Download History Failure', () => {
    it('should set download history loading to false', () => {
      const errorMessage = 'Error loading history';
      const action = SearchActions.loadDownloadHistoryFailure({ errorMessage });
      const result = searchReducer(initialState, action);

      expect(result.downloadHistory.loading).toBeFalsy();
    });
  });

  describe('Download CSV', () => {
    it('should set csv data', () => {
      const text = '';
      const action = SearchActions.downloadCSVSuccess({ text });

      const newState = searchReducer(initialState, action);
      expect(newState.downloadCSV).toEqual('');
    });

    it('should clear csv data', () => {
      const text = '';
      const action = SearchActions.clearDownloadCSV();

      const newState = searchReducer(initialState, action);
      expect(newState.downloadCSV).toEqual(null);
    });
  });
});
