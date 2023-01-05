import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { SharedTakeoffPartialState, SharedTakeoffState } from './shared-takeoff.reducer';
import { TakeoffPanelFacade } from './takeoff-panel.facade';
import * as TakeoffActions from './shared-takeoff.actions';
import { getIsTakeoffPanelOpen } from './shared-takeoff.selectors';

describe('SharedTakeoffPanelFacade', () => {
  const initialState: SharedTakeoffState = {
    activeTakeoff: undefined,
    isTakeoffQuantityReadOnly: false,
    isTakeoffPanelOpen: false,
  };

  let store: MockStore<SharedTakeoffPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        TakeoffPanelFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });
    store = TestBed.inject(Store) as MockStore<SharedTakeoffPartialState>;
  });

  it('isTakeoffPanelOpen$ should return true if contacts are loaded', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === getIsTakeoffPanelOpen) {
        return of(true);
      }
      return EMPTY;
    });

    const sharedTakeoffPanelFacade = new TakeoffPanelFacade(store);

    let isTakeoffPanelOpenStatus;
    sharedTakeoffPanelFacade.isTakeoffPanelOpen$.subscribe(
      (receivedStatus) => (isTakeoffPanelOpenStatus = receivedStatus)
    );
    expect(isTakeoffPanelOpenStatus).toEqual(true);
  });

  it('takeoffPanelClosed() should dispatch takeoff panel closed action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const sharedTakeoffFacade = new TakeoffPanelFacade(store);

    sharedTakeoffFacade.takeoffPanelClosed();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(TakeoffActions.takeoffPanelClosed());
  });
});
