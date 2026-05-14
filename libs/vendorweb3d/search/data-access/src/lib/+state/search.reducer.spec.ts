import { Action } from '@ngrx/store';
import { initialState, searchReducer, Vendorweb3dSearchState } from './search.reducer';
import * as SearchActions from './search.actions';
import {
  PRODUCTS_EMPTY_STATE,
  PRODUCTS_PAGINATED_OBJECT,
  PRODUCT_DETAILS_MOCK,
  ProductDetails,
} from '@hcworkspace/vendorweb3d/shared/model';
import {
  MOCK_TREE_DATA_RESPONSE,
  TreeNode,
  FILTER_INITIAL_STATE,
  SearchLoadTypes,
} from '@hcworkspace/vendorweb3d/search/model';

describe('Search Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = searchReducer(
      {
        ...initialState,
        treeData: [],
        isBasicTreeStructure: false,
        selectedSchedule: { path: '', schedulePath: '', manufProductLine: null },
        toggleTreeView: false,
        products: PRODUCTS_EMPTY_STATE,
        filtersState: FILTER_INITIAL_STATE,
        filtersData: null,
        selectedProductsWithFiles: [],
        productsViewType: null,
      },
      action
    );

    expect(result).toStrictEqual(initialState);
  });

  describe('Update Search State', () => {
    it('should update the state with the restored state', () => {
      const restoredState = {
        ...initialState,
        products: null,
      };
      const action = SearchActions.updateSearchState({ restoredState });
      const state = searchReducer(initialState, action);

      expect(state).toEqual({
        ...initialState,
        ...restoredState,
      });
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
      const mockSelectedSchedule = { path: 'testPath', schedulePath: 'abb\\pressure', manufProductLine: 1 };
      const action = SearchActions.selectSchedule({ selectedSchedule: mockSelectedSchedule });

      const result = searchReducer(initialState, action);

      expect(result.selectedSchedule).toEqual(mockSelectedSchedule);
    });

    it('should clear the selected schedule in the state', () => {
      const action = SearchActions.clearSelectedSchedule();

      const result = searchReducer(initialState, action);

      expect(result.selectedSchedule).toEqual({ path: '', schedulePath: '', manufProductLine: null });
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

  describe('Toggle Tree View Basic Structure', () => {
    it('should update the state with the new toggleTreeViewBasicStructure value', () => {
      const action = SearchActions.toggleTreeViewBasicStructure({ isBasicTreeStructure: true });

      const newState = searchReducer(initialState, action);
      expect(newState.isBasicTreeStructure).toEqual(true);
    });

    it('should handle toggleTreeViewBasicStructure being set to its initial value', () => {
      const action = SearchActions.toggleTreeViewBasicStructure({ isBasicTreeStructure: false });

      const newState = searchReducer(initialState, action);
      expect(newState.isBasicTreeStructure).toEqual(false);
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
          materialSchedule: [],
          pressureClass: [],
        },
      });

      const newState = searchReducer(initialState, action);
      expect(newState.products.items).toEqual([PRODUCT_DETAILS_MOCK]);
    });

    it('should update the state with the loaded products using next mode', () => {
      const initialStateNew: Vendorweb3dSearchState = {
        ...initialState,
        products: {
          items: [PRODUCT_DETAILS_MOCK],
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
          materialSchedule: [],
          pressureClass: [],
        },
      });

      const newState = searchReducer(initialStateNew, action);
      expect(newState.products.items).toEqual([PRODUCT_DETAILS_MOCK, ...[PRODUCT_DETAILS_MOCK]]);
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
          materialSchedule: [],
          pressureClass: [],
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
          materialSchedule: [],
          pressureClass: [],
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
          materialSchedule: [],
          pressureClass: [],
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

  describe('Load Product Suggestions Success', () => {
    it('should set productSuggestions on loadProductSuggestionsSuccess', () => {
      const suggestions: ProductDetails[] = [
        { id: 1, description: 'Product 1' } as ProductDetails,
        { id: 2, description: 'Product 2' } as ProductDetails,
      ];

      const action = SearchActions.loadProductSuggestionsSuccess({ suggestions });
      const state = searchReducer(initialState, action);

      expect(state.productSuggestions).toEqual(suggestions);
    });
  });
  
  describe('Load Product Suggestions Failure', () => {
    it('should set productSuggestions to empty array on loadProductSuggestionsFailure', () => {
      const errorMessage = 'Error loading product suggestions';
      const action = SearchActions.loadProductSuggestionsFailure({ errorMessage });
      const result = searchReducer(initialState, action);

      expect(result.productSuggestions).toStrictEqual([]);
    });
  });

  describe('Should set ProductsViewType', () => {
    it('should set product view type', () => {
      const viewType = 'Grid View';
      const action = SearchActions.setProductViewType({ viewType });
      const result = searchReducer(initialState, action);
      
      expect(result.productsViewType).toBe(viewType);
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
      const action = SearchActions.selectProductsWithFiles({ productFiles: [PRODUCT_DETAILS_MOCK] });

      const result = searchReducer(initialState, action);

      expect(result.selectedProductsWithFiles).toEqual([PRODUCT_DETAILS_MOCK]);
    });

    it('should remove product from selectedProductsWithFiles list', () => {
      const selectedProductsWithFiles: ProductDetails[] = [
        {
          id: 1,
          manufacturer: `manufacturer1`,
          description: '',
          productLine: '',
          image: '',
          path: '',
          downloadPath: {
            advanced: '',
            basic: '',
          },
          isFergusonApproved: false,
          material: 'Test material',
          files: [
            {
              fileName: 'file1',
              image: 'image1',
              fileType: 'itm',
              applicationVersion: null,
            },
          ],
        },
        {
          id: 2,
          manufacturer: `manufacturer1`,
          description: '',
          productLine: '',
          image: '',
          path: '',
          downloadPath: {
            advanced: '',
            basic: '',
          },
          isFergusonApproved: false,
          material: 'Test material',
          files: [
            {
              fileName: 'file1',
              image: 'image1',
              fileType: 'itm',
              applicationVersion: null,
            },
          ],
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
          downloadPath: {
            advanced: '',
            basic: '',
          },
          isFergusonApproved: false,
          material: 'Test material',
          files: [
            {
              fileName: 'file1',
              image: 'image1',
              fileType: 'itm',
              applicationVersion: null,
            },
          ],
        },
      ]);
    });

    it('should clear selected products', () => {
      const action = SearchActions.clearSelectedProductsWithFiles();

      const result = searchReducer(initialState, action);

      expect(result.selectedProductsWithFiles).toEqual([]);
    });
  });

  describe('resetState', () => {
    it('should reset current state to initial', () => {
      const expectedResult = { ...initialState };
      const action = SearchActions.resetState();
      const result = searchReducer(initialState, action);

      expect(result).toEqual(expectedResult);
    });
  });
});
