import { TestBed } from '@angular/core/testing';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as SharedTakeoffAction from '../shared-takeoff.actions';
import { getTakeoff } from '../shared-takeoff.selectors';
import * as TakeoffPanelAction from './takeoff-panel.actions';
import { TakeoffPanelFacade } from './takeoff-panel.facade';
import { getIsTakeoffPanelBusy, getIsTakeoffPanelOpen } from './takeoff-panel.selectors';

describe('SharedTakeoffPanelFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        TakeoffPanelFacade,
        provideMockStore({ }),
        provideMockActions(() => actions$),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('isTakeoffPanelBusy$ should return the panel busy state', () => {
    const storeMock = TestBed.inject(MockStore);
    storeMock.overrideSelector(getIsTakeoffPanelBusy, true);

    let isTakeoffPanelBusyStatus;
    const subject = TestBed.inject(TakeoffPanelFacade);
    subject.isTakeoffPanelBusy$.subscribe((receivedStatus) => (isTakeoffPanelBusyStatus = receivedStatus));
    expect(isTakeoffPanelBusyStatus).toEqual(true);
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

      actions$.next(SharedTakeoffAction.commitTakeoff());

      expect(emits[0]).toEqual(SharedTakeoffAction.commitTakeoff());
    });
  });

  describe('cancelTakeoff$', () => {
    it('should emit when a cancel takeoff action is receieved', () => {
      const subject = TestBed.inject(TakeoffPanelFacade);
      const emits = [];

      subject.cancelTakeoff$.subscribe((action) => emits.push(action));

      actions$.next(SharedTakeoffAction.cancelTakeoff());

      expect(emits[0]).toEqual(SharedTakeoffAction.cancelTakeoff());
    });
  });

  it('takeoffPanelCancelled() should dispatch takeoff panel cancelled action', () => {
    const store = TestBed.inject(Store);
    const subject = TestBed.inject(TakeoffPanelFacade);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    subject.takeoffPanelCancelled();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffPanelAction.takeoffPanelCancelled());
  });

  it('takeoffPanelClosed() should dispatch takeoff panel closed action', () => {
    const store = TestBed.inject(Store);
    const subject = TestBed.inject(TakeoffPanelFacade);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    subject.takeoffPanelClosed();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffPanelAction.takeoffPanelClosed());
  });

  it('takeoffPanelCommitted() should dispatch takeoff panel committed action', () => {
    const store = TestBed.inject(Store);
    const subject = TestBed.inject(TakeoffPanelFacade);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    subject.takeoffPanelCommitted();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffPanelAction.takeoffPanelCommitted());
  });

  it('takeoffPanelDestroyed() should dispatch takeoff panel destroyed action', () => {
    const store = TestBed.inject(Store);
    const subject = TestBed.inject(TakeoffPanelFacade);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    subject.takeoffPanelDestroyed();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffPanelAction.takeoffPanelDestroyed());
  });

  it('activeTakeoff$ should return the active takeoff', () => {
    const mockActiveTakeoff = { id: '123' } as ActiveTakeoff;
    const storeMock = TestBed.inject(MockStore);
    storeMock.overrideSelector(getTakeoff, mockActiveTakeoff);

    let activeTakeoff;
    const subject = TestBed.inject(TakeoffPanelFacade);
    subject.activeTakeoff$.subscribe((receivedActiveTakkeoff) => (activeTakeoff = receivedActiveTakkeoff));
    expect(activeTakeoff).not.toBeNull();
    expect(activeTakeoff.id).toEqual('123');
  });
});
