import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dSearchFacade } from './search.facade';
import * as SearchActions from './search.actions';
import { SearchPartialState } from './search.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import {
  MOCK_PRODUCTS,
  MOCK_RECORD_COUNT,
  MOCK_SEARCH_KEY,
  MOCK_START_INDEX,
} from '@hcworkspace/vendorweb3d/shared/model';
import { FILTER_INITIAL_STATE, SearchLoadTypes } from '@hcworkspace/vendorweb3d/search/model';

describe('SearchFacade', () => {
  let actions$: ReplaySubject<unknown>;
  let store: MockStore<SearchPartialState>;
  let searchFacade: Vendorweb3dSearchFacade;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [Vendorweb3dSearchFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<SearchPartialState>;
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('General', () => {
    it('should be created', () => {
      expect(searchFacade).toBeTruthy();
    });
  });

  describe('Tree Data', () => {
    it('should dispatch loadTreeData with isBasicTreeStructure=true', () => {
      searchFacade.loadTreeData(true);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.loadTreeData({ isBasicTreeStructure: true }));
    });

    it('should dispatch loadTreeData with isBasicTreeStructure=false', () => {
      searchFacade.loadTreeData(false);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.loadTreeData({ isBasicTreeStructure: false }));
    });

    it('should dispatch toggleTreeView action', () => {
      searchFacade.toggleTreeView(true);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.toggleTreeView({ toggleTreeView: true }));
    });

    it('should dispatch an action to refresh toggleTreeView from state', () => {
      searchFacade.resetToggleTreeView();
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.resetToggleTreeView());
    });
  });

  describe('Tree View Structure Toggle', () => {
    it('should dispatch toggleTreeViewStructureButton action with true', () => {
      searchFacade.toggleTreeViewBasicStructure(true);
      expect(store.dispatch).toHaveBeenCalledWith(
        SearchActions.toggleTreeViewBasicStructure({ isBasicTreeStructure: true })
      );
    });

    it('should dispatch toggleTreeViewStructureButton action with false', () => {
      searchFacade.toggleTreeViewBasicStructure(false);
      expect(store.dispatch).toHaveBeenCalledWith(
        SearchActions.toggleTreeViewBasicStructure({ isBasicTreeStructure: false })
      );
    });
  });

  describe('Schedule', () => {
    it('should dispatch selectSchedule action', () => {
      const path = '0\\0\\0';
      const schedulePath = 'ABB\\Steel';
      searchFacade.selectSchedule(path, schedulePath);
      expect(store.dispatch).toHaveBeenCalledWith(
        SearchActions.selectSchedule({ selectedSchedule: { path, schedulePath } })
      );
    });

    it('should dispatch clearSelectedSchedule action', () => {
      searchFacade.clearSelectedSchedule();
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.clearSelectedSchedule());
    });
  });

  describe('Product Management', () => {
    it('should dispatch loadProducts action', () => {
      searchFacade.loadProducts(SearchLoadTypes.New, MOCK_SEARCH_KEY, MOCK_RECORD_COUNT, MOCK_START_INDEX, []);
      expect(store.dispatch).toHaveBeenCalledWith(
        SearchActions.loadProducts({
          mode: SearchLoadTypes.New,
          searchWords: MOCK_SEARCH_KEY,
          pageSize: MOCK_RECORD_COUNT,
          pageNumber: MOCK_START_INDEX,
          filters: [],
        })
      );
    });

    it('should dispatch clearSearchResults action', () => {
      searchFacade.clearSearchResults();
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.clearSearchResults());
    });
  });

  describe('Product Suggestions', () => {
    it('should dispatch loadProductSuggestions action with searchWords', () => {
      const searchWords = 'test query';
      searchFacade.loadProductSuggestions(searchWords);
      expect(store.dispatch).toHaveBeenCalledWith(
        SearchActions.loadProductSuggestions({ searchWords })
      );
    });
  });

  describe('Grid and Filters', () => {
    it('should dispatch setFiltersState action', () => {
      searchFacade.setFiltersState(FILTER_INITIAL_STATE);
      expect(store.dispatch).toHaveBeenCalledWith(
        SearchActions.setFiltersState({ filtersState: FILTER_INITIAL_STATE })
      );
    });

    it('should dispatch an action to set null filters', () => {
      searchFacade.setFiltersState(null);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.setFiltersState({ filtersState: null }));
    });
  });

  describe('Multiselect Products', () => {
    it('should dispatch selectProductsWithFiles action', () => {
      searchFacade.selectProductsWithFiles(MOCK_PRODUCTS);
      expect(store.dispatch).toHaveBeenCalledWith(
        SearchActions.selectProductsWithFiles({ productFiles: MOCK_PRODUCTS })
      );
    });

    it('should dispatch removeSelectedProductsWithFiles action', () => {
      const productIds = [1344];
      searchFacade.removeSelectedProductsWithFiles(productIds);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.removeSelectedProductsWithFiles({ productIds }));
    });

    it('should dispatch clearSelectedProductsWithFiles action', () => {
      searchFacade.clearSelectedProductsWithFiles();
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.clearSelectedProductsWithFiles());
    });
  });

  describe('Product View Type', () => {
    it('should dispatch setProductViewType action', () => {
      const viewType = 'Grid View';
      searchFacade.setProductViewType(viewType);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.setProductViewType({ viewType }));
    });
  });
});
