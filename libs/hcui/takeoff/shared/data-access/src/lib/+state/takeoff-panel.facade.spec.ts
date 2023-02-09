import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of, ReplaySubject } from 'rxjs';
import * as TakeoffActions from './shared-takeoff.actions';
import { SharedTakeoffPartialState, SharedTakeoffState } from './shared-takeoff.reducer';
import { getIsTakeoffPanelOpen } from './shared-takeoff.selectors';
import { TakeoffPanelFacade } from './takeoff-panel.facade';

describe('SharedTakeoffPanelFacade', () => {
  let actions$: ReplaySubject<any>;
  const initialState: SharedTakeoffState = {
    activeTakeoff: undefined,
    isTakeoffQuantityReadOnly: false,
    isTakeoffPanelOpen: false,
    isLoaded: false,
  };

  let store: MockStore<SharedTakeoffPartialState>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        TakeoffPanelFacade,
        provideMockStore({
          initialState,
        }),
        provideMockActions(() => actions$),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('isTakeoffPanelOpen$ should return true if contacts are loaded', () => {
    const store = TestBed.inject(Store);
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === getIsTakeoffPanelOpen) {
        return of(true);
      }
      return EMPTY;
    });

    let isTakeoffPanelOpenStatus;
    const subject = TestBed.inject(TakeoffPanelFacade);
    subject.isTakeoffPanelOpen$.subscribe((receivedStatus) => (isTakeoffPanelOpenStatus = receivedStatus));
    expect(isTakeoffPanelOpenStatus).toEqual(true);
  });

  describe('commitTakeoff$', () => {
    it('should emit when takeoff is committed', () => {
      const storeMock = TestBed.inject(MockStore);

      const subject = TestBed.inject(TakeoffPanelFacade);
      const emits = [];

      subject.commitTakeoff$.subscribe((action) => emits.push(action));

      actions$.next(TakeoffActions.commitTakeoff());

      expect(emits[0]).toEqual(TakeoffActions.commitTakeoff());
    });
  });

  describe('cancelTakeoff$', () => {
    it('should emit when takeoff is cancelled', () => {
      const storeMock = TestBed.inject(MockStore);

      const subject = TestBed.inject(TakeoffPanelFacade);
      const emits = [];

      subject.cancelTakeoff$.subscribe((action) => emits.push(action));

      actions$.next(TakeoffActions.cancelTakeoff());

      expect(emits[0]).toEqual(TakeoffActions.cancelTakeoff());
    });
  });

  it('takeoffPanelCancelled() should dispatch takeoff panel cancelled action', () => {
    const store = TestBed.inject(Store);
    const subject = TestBed.inject(TakeoffPanelFacade);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    subject.takeoffPanelCancelled();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(TakeoffActions.takeoffPanelCancelled());
  });

  it('takeoffPanelClosed() should dispatch takeoff panel cancelled action', () => {
    const store = TestBed.inject(Store);
    const subject = TestBed.inject(TakeoffPanelFacade);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    subject.takeoffPanelClosed();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(TakeoffActions.takeoffPanelCancelled());
  });
});
