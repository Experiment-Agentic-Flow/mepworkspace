import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dSearchFacade } from './search.facade';
import { SearchPartialState } from './search.reducer';
import { provideMockActions } from '@ngrx/effects/testing';

describe('HomepageFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<SearchPartialState>;

  beforeEach(() => {

    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [
        Vendorweb3dSearchFacade,
        provideMockStore(),
        provideMockActions(() => actions$)
      ],
    });

    store = TestBed.inject(Store) as MockStore<SearchPartialState>;
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    expect(searchFacade).toBeTruthy();
  });
});