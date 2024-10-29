import { SEARCH_FEATURE_KEY, Vendorweb3dSearchState } from './search.reducer';
import { getSearchState, searchQuery } from './search.selectors';
import {
  PRODUCTS_EMPTY_STATE,
  ProductDetailsFile,
  PRODUCTS_PAGINATED_OBJECT,
  DOWNLOAD_HISTORY_PAGINATED_OBJECT,
  DOWNLOAD_HISTORY_EMPTY_STATE,
  MOCK_DOWNLOAD_FILES,
} from '@hcworkspace/vendorweb3d/shared/model';
import {
  GRID_COLUMN_COUNT_THREE,
  FILTER_INITIAL_STATE,
  FILTERS_DATA_MOCK,
  MOCK_TREE_DATA_RESPONSE
} from '@hcworkspace/vendorweb3d/search/model';

describe('Search Selectors', () => {
  let storeState: {
    search: Vendorweb3dSearchState;
  };

  const mockSelectedSchedule = { path: 'ABB\\Steel', schedulePath: 'ABB\\Steel' };

  const MOCK_DOWNLOAD_LIST: ProductDetailsFile[] = [
    { id: '1', fileName: 'file1', fileType: '', image: '', sizeInBytes: 60 },
    { id: '2', fileName: 'file2', fileType: '', image: '', sizeInBytes: 60 },
  ];

  beforeEach(() => {
    storeState = {
      search: {
        treeData: MOCK_TREE_DATA_RESPONSE,
        selectedSchedule: mockSelectedSchedule,
        toggleTreeView: true,
        products: PRODUCTS_PAGINATED_OBJECT,
        filtersState: FILTER_INITIAL_STATE,
        filtersData: FILTERS_DATA_MOCK,
        gridColumnCount: GRID_COLUMN_COUNT_THREE,
        downloadsList: MOCK_DOWNLOAD_LIST,
        hideRouteFolderPopup: false,
        downloadHistory: DOWNLOAD_HISTORY_PAGINATED_OBJECT,
        downloadFiles: MOCK_DOWNLOAD_FILES,
      },
    };
  });

  describe('getSearchState', () => {
    it('should select the feature state', () => {
      const mockSearchState: Vendorweb3dSearchState = {
        treeData: MOCK_TREE_DATA_RESPONSE,
        selectedSchedule: mockSelectedSchedule,
        toggleTreeView: true,
        products: PRODUCTS_EMPTY_STATE,
        filtersState: FILTER_INITIAL_STATE,
        filtersData: FILTERS_DATA_MOCK,
        gridColumnCount: GRID_COLUMN_COUNT_THREE,
        downloadsList: MOCK_DOWNLOAD_LIST,
        hideRouteFolderPopup: false,
        downloadHistory: DOWNLOAD_HISTORY_PAGINATED_OBJECT,
        downloadFiles: MOCK_DOWNLOAD_FILES,
      };
      const state = {
        [SEARCH_FEATURE_KEY]: mockSearchState,
      };

      const result = getSearchState(state);

      expect(result).toBe(mockSearchState);
    });
  });

  describe('getTreeData', () => {
    it('should return the current tree data', () => {
      const result = searchQuery.getTreeData(storeState);
      expect(result).toEqual(MOCK_TREE_DATA_RESPONSE);
    });

    it('should handle empty tree data', () => {
      storeState = {
        search: {
          ...storeState.search,
          treeData: [],
        },
      };
      const result = searchQuery.getTreeData(storeState);
      expect(result).toEqual([]);
    });

    it('should handle undefined treeData', () => {
      storeState = {
        search: {
          ...storeState.search,
          treeData: undefined,
        },
      };
      const result = searchQuery.getTreeData(storeState);
      expect(result).toEqual(undefined);
    });
  });

  describe('getToggleTreeView', () => {
    it('should return the current toggle view', () => {
      const result = searchQuery.getToggleTreeView(storeState);
      expect(result).toEqual(true);
    });

    it('should handle undefined toggleTreeView', () => {
      storeState = {
        search: {
          ...storeState.search,
          toggleTreeView: undefined,
        },
      };
      const result = searchQuery.getToggleTreeView(storeState);
      expect(result).toEqual(undefined);
    });
  });

  describe('getSelectSchedule', () => {
    it('should return the current schedule', () => {
      const result = searchQuery.getSelectSchedule(storeState);
      expect(result).toEqual(mockSelectedSchedule);
    });

    it('should handle undefined selectedSchedule', () => {
      storeState = {
        search: {
          ...storeState.search,
          selectedSchedule: undefined,
        },
      };
      const result = searchQuery.getSelectSchedule(storeState);
      expect(result).toEqual(undefined);
    });
  });

  describe('getAllProducts', () => {
    it('should return the current products data', () => {
      const result = searchQuery.getAllProducts(storeState);
      expect(result).toEqual(PRODUCTS_PAGINATED_OBJECT);
    });

    it('should handle empty products data', () => {
      storeState = {
        search: {
          ...storeState.search,
          products: PRODUCTS_EMPTY_STATE,
        },
      };
      const result = searchQuery.getAllProducts(storeState);
      expect(result).toEqual(PRODUCTS_EMPTY_STATE);
    });

    it('should handle undefined products', () => {
      storeState = {
        search: {
          ...storeState.search,
          products: undefined,
        },
      };
      const result = searchQuery.getAllProducts(storeState);
      expect(result).toEqual(undefined);
    });
  });

  describe('getGridColumnCount', () => {
    it('should return grid column count', () => {
      const result = searchQuery.getGridColumnCount(storeState);
      expect(result).toEqual(GRID_COLUMN_COUNT_THREE);
    });

    it('should handle null grid column count', () => {
      storeState = {
        search: {
          ...storeState.search,
          gridColumnCount: null,
        },
      };
      const result = searchQuery.getGridColumnCount(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getDownloadsList', () => {
    it('should return downloads list', () => {
      const result = searchQuery.getDownloadsList(storeState);
      expect(result).toEqual(MOCK_DOWNLOAD_LIST);
    });

    it('should handle undefined download data', () => {
      storeState = {
        search: {
          ...storeState.search,
          downloadsList: undefined,
        },
      };
      const result = searchQuery.getDownloadsList(storeState);
      expect(result).toEqual(undefined);
    });
  });

  describe('getFiltersData', () => {
    it('should return filters data', () => {
      const result = searchQuery.getFiltersData(storeState);
      expect(result).toEqual(FILTERS_DATA_MOCK);
    });

    it('should handle null filters data', () => {
      storeState = {
        search: {
          ...storeState.search,
          filtersData: null,
        },
      };
      const result = searchQuery.getFiltersData(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getFiltersState', () => {
    it('should return filters state', () => {
      const result = searchQuery.getFiltersState(storeState);
      expect(result).toEqual(FILTER_INITIAL_STATE);
    });

    it('should handle null filters state', () => {
      storeState = {
        search: {
          ...storeState.search,
          filtersState: null,
        },
      };
      const result = searchQuery.getFiltersState(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getHideRouteFolderPopup', () => {
    it('should return hide route folder popup', () => {
      const result = searchQuery.getHideRouteFolderPopup(storeState);
      expect(result).toEqual(false);
    });

    it('should handle null hide route folder popup', () => {
      storeState = {
        search: {
          ...storeState.search,
          hideRouteFolderPopup: null,
        },
      };
      const result = searchQuery.getHideRouteFolderPopup(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getDownloadHistoryList', () => {
    it('should return the current download history', () => {
      const result = searchQuery.getDownloadHistoryList(storeState);
      expect(result).toEqual(DOWNLOAD_HISTORY_PAGINATED_OBJECT);
    });

    it('should handle empty download history list', () => {
      storeState = {
        search: {
          ...storeState.search,
          downloadHistory: DOWNLOAD_HISTORY_EMPTY_STATE,
        },
      };
      const result = searchQuery.getDownloadHistoryList(storeState);
      expect(result).toEqual(DOWNLOAD_HISTORY_EMPTY_STATE);
    });

    it('should handle undefined download history list', () => {
      storeState = {
        search: {
          ...storeState.search,
          downloadHistory: undefined,
        },
      };
      const result = searchQuery.getDownloadHistoryList(storeState);
      expect(result).toEqual(undefined);
    });
  });

  describe('getDownloadFiles', () => {
    it('should return the download files', () => {
      const result = searchQuery.getDownloadFiles(storeState);
      expect(result).toEqual(MOCK_DOWNLOAD_FILES);
    });
  });
});
