import { Action } from '@ngrx/store';
import { initialState, searchReducer, Vendorweb3dSearchState } from './search.reducer';
import * as SearchActions from './search.actions';
import {
  MOCK_PRODUCTS,
  PRODUCTS_EMPTY_STATE,
  PRODUCTS_PAGINATED_OBJECT,
  PRODUCT_MOCK,
  Product,
} from '@hcworkspace/vendorweb3d/shared/model';
import {
  MOCK_TREE_DATA_RESPONSE,
  TreeNode,
  FILTER_INITIAL_STATE,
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
        selectedProductsWithFiles: [],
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

    it('should clear the selected schedule in the state', () => {
      const action = SearchActions.clearSelectedSchedule();

      const result = searchReducer(initialState, action);

      expect(result.selectedSchedule).toEqual({ path: '', schedulePath: '' });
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
        filters: {
          categories: [],
          manufacturers: [],
          materials: [],
          installTypes: [],
          productTypes: [],
        },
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
        filters: {
          categories: [],
          manufacturers: [],
          materials: [],
          installTypes: [],
          productTypes: [],
        },
      });

      const newState = searchReducer(initialStateNew, action);
      expect(newState.products.items).toEqual([PRODUCT_MOCK, ...MOCK_PRODUCTS]);
    });

    it('should handle empty array value using new mode', () => {
      const action = SearchActions.loadProductsSuccess({
        products: PRODUCTS_EMPTY_STATE,
        mode: SearchLoadTypes.New,
        filters: null,
      });

      const newState = searchReducer(initialState, action);
      expect(newState.products.items).toEqual([]);
    });

    it('should handle empty array value using next mode', () => {
      const action = SearchActions.loadProductsSuccess({
        products: PRODUCTS_EMPTY_STATE,
        mode: SearchLoadTypes.Next,
        filters: null,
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
        filters: {
          categories: [],
          manufacturers: [],
          materials: [],
          installTypes: [],
          productTypes: [],
        },
      });

      const newState = searchReducer(initialState, action);

      expect(newState.products.items).toEqual([]);
    });

    it('should handle null products using new mode', () => {
      const action = SearchActions.loadProductsSuccess({
        products: null,
        mode: SearchLoadTypes.New,
        filters: {
          categories: [],
          manufacturers: [],
          materials: [],
          installTypes: [],
          productTypes: [],
        },
      });

      const newState = searchReducer(initialState, action);
      expect(newState.products.items).toEqual([]);
    });

    it('should handle null products using next mode', () => {
      const action = SearchActions.loadProductsSuccess({
        products: null,
        mode: SearchLoadTypes.Next,
        filters: {
          categories: [],
          manufacturers: [],
          materials: [],
          installTypes: [],
          productTypes: [],
        },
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

  describe('Select Products With Files', () => {
    it('should add selected products to selectedProductsWithFiles list', () => {
      const action = SearchActions.selectProductsWithFiles({ productFiles: MOCK_PRODUCTS });

      const result = searchReducer(initialState, action);

      expect(result.selectedProductsWithFiles).toEqual(MOCK_PRODUCTS);
    });

    it('should remove product from selectedProductsWithFiles list', () => {
      const selectedProductsWithFiles: Product[] = [
        {
          id: 1,
          manufacturer: `manufacturer1`,
          description: '',
          productLine: '',
          image: '',
          path: '',
          isFergusonApproved: false,
          fileTypes: ['itm'],
        },
        {
          id: 2,
          manufacturer: `manufacturer1`,
          description: '',
          productLine: '',
          image: '',
          path: '',
          isFergusonApproved: false,
          fileTypes: ['itm'],
        },
      ];
      const stateWithDownloads = {
        ...initialState,
        selectedProductsWithFiles,
      };

      const productIds = [1];
      const action = SearchActions.removeSelectedProductsWithFiles({ productIds });
      const result = searchReducer(stateWithDownloads, action);

      expect(result.selectedProductsWithFiles).toEqual([
        {
          id: 2,
          manufacturer: `manufacturer1`,
          description: '',
          productLine: '',
          image: '',
          path: '',
          isFergusonApproved: false,
          fileTypes: ['itm'],
        },
      ]);
    });

    it('should clear selected products', () => {
      const action = SearchActions.clearSelectedProductsWithFiles();

      const result = searchReducer(initialState, action);

      expect(result.selectedProductsWithFiles).toEqual([]);
    });
  });
});
