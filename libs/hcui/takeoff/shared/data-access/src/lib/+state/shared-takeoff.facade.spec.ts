import { SharedTakeoffPartialState, SharedTakeoffState } from './shared-takeoff.reducer';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { SharedTakeoffFacade } from './shared-takeoff.facade';
import * as TakeoffActions from './shared-takeoff.actions';

describe('SharedTakeoffFacade', () => {
  const initialState: SharedTakeoffState = {
    isTakeoffPanelOpen: false,
  };

  let store: MockStore<SharedTakeoffPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SharedTakeoffFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });
    store = TestBed.inject(Store) as MockStore<SharedTakeoffPartialState>;
  });

  it('startTakeoff() should dispatch start takeoff action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const sharedTakeoffFacade = new SharedTakeoffFacade(store);

    sharedTakeoffFacade.startTakeoff();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(TakeoffActions.startTakeoff());
  });
});
