import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dSearchFacade } from './search.facade';
import * as SearchActions from './search.actions';
import { SearchPartialState } from './search.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import { MOCK_RECORD_COUNT, MOCK_SEARCH_KEY, MOCK_START_INDEX } from '@hcworkspace/vendorweb3d/shared/model';
import { GRID_COLUMN_COUNT_THREE } from '@hcworkspace/vendorweb3d/search/model';

describe('SearchFacade', () => {
  let actions$: ReplaySubject<any>;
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

  it('should be created', () => {
    const searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    expect(searchFacade).toBeTruthy();
  });

  it('loadTreeData should dispatch a loadTreeData action', () => {
    const searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    searchFacade.loadTreeData();

    expect(store.dispatch).toHaveBeenCalledWith(SearchActions.loadTreeData());
  });

  it('loadMaterialSchedule should dispatch a loadMaterialSchedule action', () => {
    const searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    searchFacade.loadMaterialSchedule('id');

    expect(store.dispatch).toHaveBeenCalledWith(SearchActions.loadMaterialSchedule({ id: 'id' }));
  });

  it('toggleTreeView should dispatch a toggleTreeView action', () => {
    const searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    searchFacade.toggleTreeView(true);

    expect(store.dispatch).toHaveBeenCalledWith(SearchActions.toggleTreeView({ toggleTreeView: true }));
  });

  it('should dispatch an action to refresh toggleTreeView from state', () => {
    const storeMock = TestBed.inject(Store);
    const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

    const subject = TestBed.inject(Vendorweb3dSearchFacade);
    subject.resetToggleTreeView();

    expect(dispatchSpy).toHaveBeenCalledWith(SearchActions.resetToggleTreeView());
  });

  it('selectSchedule should dispatch a selectSchedule action', () => {
    const path = 'ABB\\Steel';
    const id = '34242';
    const searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    searchFacade.selectSchedule(path, id);

    expect(store.dispatch).toHaveBeenCalledWith(SearchActions.selectSchedule({ selectedSchedule: { path, id } }));
  });

  describe('setSearchBreadcrumbs', () => {
    it('should dispatch an action to set search breadcrumbs', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn(() => 'dispatch');

      const subject = TestBed.inject(Vendorweb3dSearchFacade);
      subject.setSearchBreadcrumbs([{ name: 'search', path: '/search' }]);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SearchActions.setSearchBreadcrumbs({ searchBreadcrumbs: [{ name: 'search', path: '/search' }] })
      );
    });

    it('should dispatch an action to set empty search breadcrumbs', () => {
      searchFacade.setSearchBreadcrumbs([]);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.setSearchBreadcrumbs({ searchBreadcrumbs: [] }));
    });
  });

  describe('addNewBreadcrumb', () => {
    it('should dispatch an action to add new breadcrumb', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn(() => 'dispatch');
      const subject = TestBed.inject(Vendorweb3dSearchFacade);
      subject.addNewBreadcrumb({ name: 'search', path: '/search' });

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SearchActions.addNewBreadcrumb({ searchBreadcrumb: { name: 'search', path: '/search' } })
      );
    });

    it('should dispatch an action to add a null breadcrumb', () => {
      searchFacade.addNewBreadcrumb(null as any);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.addNewBreadcrumb({ searchBreadcrumb: null as any }));
    });
  });

  describe('searchBreadcrumbsChanged', () => {
    it('should dispatch an action to change breadcrumbs', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn(() => 'dispatch');

      const subject = TestBed.inject(Vendorweb3dSearchFacade);
      subject.searchBreadcrumbsChanged(2);

      expect(storeMock.dispatch).toHaveBeenCalledWith(SearchActions.searchBreadcrumbsChanged({ index: 2 }));
    });

    it('should dispatch an action to change breadcrumbs with a negative index', () => {
      searchFacade.searchBreadcrumbsChanged(-1);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.searchBreadcrumbsChanged({ index: -1 }));
    });
  });

  describe('loadProducts', () => {
    it('loadProducts should dispatch a loadProducts action', () => {
      const searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
      searchFacade.loadProducts(MOCK_SEARCH_KEY, MOCK_START_INDEX, MOCK_RECORD_COUNT);

      expect(store.dispatch).toHaveBeenCalledWith(
        SearchActions.loadProducts({
          searchWords: MOCK_SEARCH_KEY,
          recordCount: MOCK_RECORD_COUNT,
          startIndex: MOCK_START_INDEX,
        })
      );
    });
  });

  describe('clearSearchResults', () => {
    it('should dispatch an action to clear search results from state', () => {
      const storeMock = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(Vendorweb3dSearchFacade);

      subject.clearSearchResults();

      expect(dispatchSpy).toHaveBeenCalledWith(SearchActions.clearSearchResults());
    });
  });

  describe('setGridColumnCount', () => {
    it('should dispatch an action to set grid column count', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn(() => 'dispatch');

      const subject = TestBed.inject(Vendorweb3dSearchFacade);
      subject.setGridColumnCount(GRID_COLUMN_COUNT_THREE);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        SearchActions.setGridColumnCount({ count: GRID_COLUMN_COUNT_THREE })
      );
    });

    it('should dispatch an action to set null grid column count', () => {
      searchFacade.setGridColumnCount(null);
      expect(store.dispatch).toHaveBeenCalledWith(SearchActions.setGridColumnCount({ count: null }));
    });
  });
});
