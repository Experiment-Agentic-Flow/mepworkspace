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
});
