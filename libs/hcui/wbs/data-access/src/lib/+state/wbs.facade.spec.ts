import { WbsFacade } from './wbs.facade';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { WbsPartialState, WbsState } from './wbs.reducer';

describe('WbsFacade', () => {
  const initialState: WbsState = {
    customerHasWbsForest : false,
    wbsReferenceData: null
  };

  let store: MockStore<WbsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [WbsFacade, provideMockStore({ initialState })]
    });

    store = TestBed.inject(Store) as MockStore<WbsPartialState>;
  });

  it('should be created', () => {
    const subject = TestBed.inject(WbsFacade);
    expect(subject).toBeTruthy();
  });
});
