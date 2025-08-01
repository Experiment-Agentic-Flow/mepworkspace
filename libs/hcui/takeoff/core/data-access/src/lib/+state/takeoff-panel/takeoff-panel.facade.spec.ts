import { TestBed } from '@angular/core/testing';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as CoreTakeoffAction from '../core-takeoff.actions';
import { getTakeoff } from '../core-takeoff.selectors';
import * as TakeoffPanelAction from './takeoff-panel.actions';
import { TakeoffPanelFacade } from './takeoff-panel.facade';
import { getIsTakeoffPanelBusy, getIsTakeoffPanelOpen } from './takeoff-panel.selectors';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('TakeoffPanelFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [],
      providers: [TakeoffPanelFacade, provideMockStore({}), provideMockActions(() => actions$)],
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
    it('should emit annotation groups when a commit takeoff action is received', () => {
      const subject = TestBed.inject(TakeoffPanelFacade);
      const mockAnnotationGroups = [{ id: 'group1' } as AnnotationGroup, { id: 'group2' } as AnnotationGroup];
      const emits = [];

      subject.commitTakeoff$.subscribe((annotationGroups) => emits.push(annotationGroups));

      actions$.next(CoreTakeoffAction.commitTakeoff({ annotationGroups: mockAnnotationGroups }));

      expect(emits[0]).toEqual(mockAnnotationGroups);
    });
  });

  describe('cancelTakeoff$', () => {
    it('should emit when a cancel takeoff action is receieved', () => {
      const subject = TestBed.inject(TakeoffPanelFacade);
      const emits = [];

      subject.cancelTakeoff$.subscribe((action) => emits.push(action));

      actions$.next(CoreTakeoffAction.cancelTakeoff());

      expect(emits[0]).toEqual(CoreTakeoffAction.cancelTakeoff());
    });
  });

  it('panelCancelled() should dispatch takeoff panel cancelled action', () => {
    const store = TestBed.inject(Store);
    const subject = TestBed.inject(TakeoffPanelFacade);
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    subject.takeoffPanelCancelled();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffPanelAction.panelCancelled());
  });

  it('panelClosed() should dispatch takeoff panel closed action', () => {
    const store = TestBed.inject(Store);
    const subject = TestBed.inject(TakeoffPanelFacade);
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    subject.takeoffPanelClosed();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffPanelAction.panelClosed());
  });

  it('panelCommitted() should dispatch takeoff panel committed action', () => {
    const store = TestBed.inject(Store);
    const subject = TestBed.inject(TakeoffPanelFacade);
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    subject.takeoffPanelCommitted();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffPanelAction.panelCommitted());
  });

  it('takeoffPanelBusy() should dispatch takeoff panel busy action', () => {
    const store = TestBed.inject(Store);
    const subject = TestBed.inject(TakeoffPanelFacade);
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    subject.takeoffPanelBusy();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffPanelAction.takeoffPanelBusy());
  });

  it('panelDestroyed() should dispatch takeoff panel destroyed action', () => {
    const store = TestBed.inject(Store);
    const subject = TestBed.inject(TakeoffPanelFacade);
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    subject.takeoffPanelDestroyed();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffPanelAction.panelDestroyed());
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
