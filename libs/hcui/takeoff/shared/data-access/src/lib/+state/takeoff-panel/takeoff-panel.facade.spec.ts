import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of, ReplaySubject } from 'rxjs';
import * as TakeoffActions from '../shared-takeoff.actions';
import { SharedTakeoffState } from '../shared-takeoff.reducer';
import { getIsTakeoffPanelOpen } from '../shared-takeoff.selectors';
import { TakeoffPanelFacade } from './takeoff-panel.facade';

describe('SharedTakeoffPanelFacade', () => {
  let actions$: ReplaySubject<any>;
  const initialState: SharedTakeoffState = {
    activeTakeoff: undefined,
    isTakeoffQuantityReadOnly: false,
    isTakeoffPanelOpen: false,
    isLoaded: false,
  };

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

  it('isTakeoffPanelOpen$ should return the panel loaded state', () => {
    const storeMock = TestBed.inject(MockStore);
    storeMock.overrideSelector(getIsTakeoffPanelOpen, true);

    let isTakeoffPanelOpenStatus;
    const subject = TestBed.inject(TakeoffPanelFacade);
    subject.isTakeoffPanelOpen$.subscribe((receivedStatus) => (isTakeoffPanelOpenStatus = receivedStatus));
    expect(isTakeoffPanelOpenStatus).toEqual(true);
  });

  describe('commitTakeoff$', () => {
    it('should emit when a comit takeoff action is receieved', () => {
      const subject = TestBed.inject(TakeoffPanelFacade);
      const emits = [];

      subject.commitTakeoff$.subscribe((action) => emits.push(action));

      actions$.next(TakeoffActions.commitTakeoff());

      expect(emits[0]).toEqual(TakeoffActions.commitTakeoff());
    });
  });

  describe('cancelTakeoff$', () => {
    it('should emit when a cancel takeoff action is receieved', () => {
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

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffActions.takeoffPanelCancelled());
  });

  it('takeoffPanelClosed() should dispatch takeoff panel closed action', () => {
    const store = TestBed.inject(Store);
    const subject = TestBed.inject(TakeoffPanelFacade);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    subject.takeoffPanelClosed();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffActions.takeoffPanelClosed());
  });

  it('takeoffPanelDestroyed() should dispatch takeoff panel destroyed action', () => {
    const store = TestBed.inject(Store);
    const subject = TestBed.inject(TakeoffPanelFacade);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    subject.takeoffPanelDestroyed();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffActions.takeoffPanelDestroyed());
  });
});
