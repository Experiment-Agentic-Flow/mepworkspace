import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MepGridViewsPartialState } from './mep-grid-views.reducer';
import { TestBed } from '@angular/core/testing';
import { initialState } from '@hcworkspace/fmsconnect/data-access';
import { Store } from '@ngrx/store';
import { MepGridViewsFacade } from './mep-grid-views.facade';

describe('MepGridViewsFacade', () => {
  let store: MockStore<MepGridViewsPartialState>;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MepGridViewsFacade, provideMockStore({ initialState })],
    });

    store = TestBed.inject(Store) as MockStore<MepGridViewsPartialState>;
    spyOn(store, 'dispatch');
    spyOn(store, 'select');
  });

  it('should be created', () => {});
});
