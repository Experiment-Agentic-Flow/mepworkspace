import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dHomePageFacade } from './homepage.facade';
import { HomePagePartialState } from './homepage.reducer';
import { provideMockActions } from '@ngrx/effects/testing';

describe('HomepageFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<HomePagePartialState>;

  beforeEach(() => {

    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [
        Vendorweb3dHomePageFacade,
        provideMockStore(),
        provideMockActions(() => actions$)
      ],
    });

    store = TestBed.inject(Store) as MockStore<HomePagePartialState>;
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const homePageFacade = TestBed.inject(Vendorweb3dHomePageFacade);
    expect(homePageFacade).toBeTruthy();
  });
});