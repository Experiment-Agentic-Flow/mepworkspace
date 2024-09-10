import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dSearchFacade } from './search.facade';
import * as SearchActions from './search.actions';
import { SearchPartialState } from './search.reducer';
import { provideMockActions } from '@ngrx/effects/testing';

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

  it('loadNodes should dispatch a loadNodes action', () => {
    const projectsFacade = TestBed.inject(Vendorweb3dSearchFacade);
    projectsFacade.loadNodes();

    expect(store.dispatch).toHaveBeenCalledWith(SearchActions.loadNodes({}));
  });

  it('should dispatch loadChildrenNodes action with payload', () => {
    const parentName = 'ABB';
    const projectsFacade = TestBed.inject(Vendorweb3dSearchFacade);
    projectsFacade.loadChildrenNodes(parentName);
    expect(store.dispatch).toHaveBeenCalledWith(SearchActions.loadNodes({ parentName }));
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
  });

  describe('searchBreadcrumbsChanged', () => {
    it('should dispatch an action to change breadcrumbs', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn(() => 'dispatch');

      const subject = TestBed.inject(Vendorweb3dSearchFacade);
      subject.searchBreadcrumbsChanged(2);

      expect(storeMock.dispatch).toHaveBeenCalledWith(SearchActions.searchBreadcrumbsChanged({ index: 2 }));
    });
  });
});
