import { SEARCH_FEATURE_KEY, Vendorweb3dSearchState } from './search.reducer';
import { getSearchState, searchQuery } from './search.selectors';
import { MOCK_PRODUCTS, PRODUCTS_EMPTY_STATE, PRODUCTS_PAGINATED_OBJECT } from '@hcworkspace/vendorweb3d/shared/model';
import {
  FILTER_INITIAL_STATE,
  FILTERS_TEST_DATA_MOCK,
  MOCK_TREE_DATA_RESPONSE,
} from '@hcworkspace/vendorweb3d/search/model';

describe('Search Selectors', () => {
  let storeState: {
    search: Vendorweb3dSearchState;
  };

  const mockSelectedSchedule = { path: 'ABB\\Steel', schedulePath: 'ABB\\Steel' };

  beforeEach(() => {
    storeState = {
      search: {
        treeData: MOCK_TREE_DATA_RESPONSE,
        selectedSchedule: mockSelectedSchedule,
        toggleTreeView: true,
        products: PRODUCTS_PAGINATED_OBJECT,
        filtersState: FILTER_INITIAL_STATE,
        filtersData: FILTERS_TEST_DATA_MOCK,
        selectedProductsWithFiles: MOCK_PRODUCTS,
        isBasicTreeStructure: false,
        productsViewType: null,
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
        filtersData: FILTERS_TEST_DATA_MOCK,
        selectedProductsWithFiles: MOCK_PRODUCTS,
        isBasicTreeStructure: false,
        productsViewType: null,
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

  describe('getIsBasicTreeViewStucture selector', () => {
    it('should return true when isBasicTreeStructure is true', () => {
      storeState.search.isBasicTreeStructure = true;
      const result = searchQuery.getIsBasicTreeViewStructure(storeState);
      expect(result).toBe(true);
    });

    it('should return false when isBasicTreeStructure is false', () => {
      const result = searchQuery.getIsBasicTreeViewStructure(storeState);
      expect(result).toBe(false);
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

  describe('getFiltersData', () => {
    it('should return filters data', () => {
      const result = searchQuery.getFiltersData(storeState);
      expect(result).toEqual(FILTERS_TEST_DATA_MOCK);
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

  describe('getSelectProductsWithFiles', () => {
    it('should return selected products', () => {
      const result = searchQuery.getSelectProductsWithFiles(storeState);
      expect(result).toEqual(MOCK_PRODUCTS);
    });
  });

  describe('getProductViewType', () => {
    it('should return the current product view type', () => {
      storeState.search.productsViewType = 'Grid View';
      const result = searchQuery.getProductViewType(storeState);
      expect(result).toBe('Grid View');
    });

    it('should handle null product view type', () => {
      storeState.search.productsViewType = null;
      const result = searchQuery.getProductViewType(storeState);
      expect(result).toBeNull();
    });
  });
});
