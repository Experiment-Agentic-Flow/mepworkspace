import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dHomePageFacade } from './homepage.facade';
import { HomePagePartialState } from './homepage.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import * as HomePageActions from './homepage.actions';

describe('HomepageFacade', () => {
  let actions$: ReplaySubject<{ pageNum: number; pageSize: number; apiVer: string }>;
  let store: MockStore<HomePagePartialState>;
  let homePageFacade: Vendorweb3dHomePageFacade;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [Vendorweb3dHomePageFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<HomePagePartialState>;
    homePageFacade = TestBed.inject(Vendorweb3dHomePageFacade);
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    expect(homePageFacade).toBeTruthy();
  });

  it('loadCategories should dispatch appropriate action', () => {
    const props = {
      pageNum: null,
      pageSize: null,
      apiVer: null,
    };

    homePageFacade.loadCategoriesData();

    expect(store.dispatch).toHaveBeenCalledWith(HomePageActions.loadCategories(props));
  });
});
