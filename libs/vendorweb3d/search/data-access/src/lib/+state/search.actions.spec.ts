import * as SearchActions from './search.actions';
import {
  MOCK_PRODUCTS,
  MOCK_RECORD_COUNT,
  MOCK_SEARCH_KEY,
  MOCK_START_INDEX,
  ProductDetails,
  PRODUCTS_PAGINATED_OBJECT,
} from '@hcworkspace/vendorweb3d/shared/model';
import { FILTER_INITIAL_STATE, SearchLoadTypes } from '@hcworkspace/vendorweb3d/search/model';

describe('Search Actions', () => {
  it('should create searchEffectsInit action', () => {
    const action = SearchActions.searchEffectsInit();
    expect(action.type).toBe('[Search] Init');
  });

  it('should create loadTreeData action', () => {
    const action = SearchActions.loadTreeData({ isBasicTreeStructure: false });
    expect(action.type).toBe('[TreeView] Load Tree Data');
  });

  it('should create loadTreeDataSuccess action with payload', () => {
    const nodes = [{ name: 'ABB', folders: [], schedules: null }];
    const action = SearchActions.loadTreeDataSuccess({ nodes });
    expect(action.type).toBe('[TreeView] Load Tree Data Success');
    expect(action.nodes).toEqual(nodes);
  });

  it('should create loadTreeDataFailure action with payload', () => {
    const errorMessage = 'Error loading data';
    const action = SearchActions.loadTreeDataFailure({ errorMessage });
    expect(action.type).toBe('[TreeView] Load Tree Data Failure');
    expect(action.errorMessage).toBe(errorMessage);
  });

  it('should create toggleTreeView action with payload', () => {
    const toggleTreeView = true;
    const action = SearchActions.toggleTreeView({ toggleTreeView });
    expect(action.type).toBe('[TreeView] Toggle Tree View');
    expect(action.toggleTreeView).toBe(toggleTreeView);
  });

  it('should create toggleTreeViewBasicStructure action with payload', () => {
    const isBasicTreeStructure = true;
    const action = SearchActions.toggleTreeViewBasicStructure({ isBasicTreeStructure });
    expect(action.type).toBe('[TreeView] Toggle Tree View Basic Structure');
    expect(action.isBasicTreeStructure).toBe(isBasicTreeStructure);
  });

  it('should create resetToggleTreeView action with payload', () => {
    const action = SearchActions.resetToggleTreeView();
    expect(action.type).toBe('[TreeView] Reset Toggle Tree View');
  });

  it('should create selectSchedule action with payload', () => {
    const selectedSchedule = {
      path: 'ABB\\Steel',
      schedulePath: '131313',
    };

    const action = SearchActions.selectSchedule({ selectedSchedule });
    expect(action.type).toBe('[TreeView] Select Schedule');
    expect(action.selectedSchedule).toEqual(selectedSchedule);
  });

  it('should create clearSelectedSchedule action', () => {
    const action = SearchActions.clearSelectedSchedule();
    expect(action.type).toBe('[TreeView] Clear Selected Schedule');
  });

  it('should create loadProducts action', () => {
    const action = SearchActions.loadProducts({
      mode: SearchLoadTypes.New,
      searchWords: MOCK_SEARCH_KEY,
      pageSize: MOCK_RECORD_COUNT,
      pageNumber: MOCK_START_INDEX,
      filters: [],
    });
    expect(action.type).toBe('[Search] Load Products');
  });

  it('should create loadProductsSuccess action with payload', () => {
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

    expect(action.type).toBe('[Search] Load Products Success');
    expect(action.products).toEqual(PRODUCTS_PAGINATED_OBJECT);
    expect(action.mode).toEqual(SearchLoadTypes.New);
  });

  it('should create loadProductsFailure action with payload', () => {
    const errorMessage = 'Error loading data';
    const action = SearchActions.loadProductsFailure({ errorMessage });
    expect(action.type).toBe('[Search] Load Products Failure');
    expect(action.errorMessage).toBe(errorMessage);
  });

  it('should create loadProductSuggestions action with payload', () => {
    const searchWords = 'test';
    const action = SearchActions.loadProductSuggestions({ searchWords });
    expect(action.type).toBe('[Search] Load Product Suggestions');
    expect(action.searchWords).toBe(searchWords);
  });

  it('should create loadProductSuggestionsSuccess action with payload', () => {
    const suggestions: ProductDetails[] = [
      { id: 1, description: 'Prod1' } as ProductDetails,
      { id: 2, description: 'Prod2' } as ProductDetails,
    ];
    const action = SearchActions.loadProductSuggestionsSuccess({ suggestions });
    expect(action.type).toBe('[Search] Load Product Suggestions Success');
    expect(action.suggestions).toEqual(suggestions);
  });
  
  it('should create setProductViewType action with payload', () => {
    const viewType = 'Grid View';
    const action = SearchActions.setProductViewType({ viewType });
    expect(action.type).toBe('[Search] Set Product View Type');
    expect(action.viewType).toBe(viewType);
  });

  it('should create clearSearchResults action', () => {
    const action = SearchActions.clearSearchResults();
    expect(action.type).toBe('[Search] Clear Search Results');
  });

  it('should set filters state action with payload', () => {
    const filtersState = FILTER_INITIAL_STATE;
    const action = SearchActions.setFiltersState({ filtersState: filtersState });
    expect(action.type).toBe('[Filter] Set Filters State');
    expect(action.filtersState).toBe(filtersState);
  });

  it('should create selectProductsWithFiles action with payload', () => {
    const action = SearchActions.selectProductsWithFiles({ productFiles: MOCK_PRODUCTS });
    expect(action.type).toBe('[Products] Select Products With Files');
  });

  it('should create removeSelectedProductsWithFiles action with payload', () => {
    const productIds = [1423];
    const action = SearchActions.removeSelectedProductsWithFiles({ productIds });
    expect(action.type).toBe('[Products] Remove Selected Products With Files');
  });

  it('should create clearSelectedProductsWithFiles action', () => {
    const action = SearchActions.clearSelectedProductsWithFiles();
    expect(action.type).toBe('[Products] Clear Selected Products With Files');
  });
});
