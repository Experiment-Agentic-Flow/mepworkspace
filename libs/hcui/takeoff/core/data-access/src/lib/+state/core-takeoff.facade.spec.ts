import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as CoreTakeoffAction from './core-takeoff.actions';
import { CoreTakeoffFacade } from './core-takeoff.facade';
import * as TakeoffPanelAction from './takeoff-panel/takeoff-panel.actions';

describe('CoreTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [CoreTakeoffFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
    jest.restoreAllMocks();
  });

  describe('takeoffFinished$', () => {
    it('should emit when the panel is cancelled', () => {
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];
      subject.takeoffFinished$.subscribe((emit) => emits.push(emit));
      actions$.next(TakeoffPanelAction.panelCancelled());
      expect(emits.length).toEqual(1);
    });

    it('should emit when the panel is closed', () => {
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];
      subject.takeoffFinished$.subscribe((emit) => emits.push(emit));
      actions$.next(TakeoffPanelAction.panelClosed());
      expect(emits.length).toEqual(1);
    });

    it('should emit when takeoff is committed successfully', () => {
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];
      subject.takeoffFinished$.subscribe((emit) => emits.push(emit));
      actions$.next(CoreTakeoffAction.takeoffCommitSuccess());
      expect(emits.length).toEqual(1);
    });

    it('should emit when takeoff is edited successfully', () => {
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];
      subject.takeoffFinished$.subscribe((emit) => emits.push(emit));
      actions$.next(CoreTakeoffAction.takeoffEditSuccess({ id: 'takeoff-123', description: 'desc' }));
      expect(emits.length).toEqual(1);
    });
  });

  describe('takeoffError$', () => {
    it('should emit when a takeoff commit fails', () => {
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];
      subject.takeoffError$.subscribe((emit) => emits.push(emit));
      actions$.next(CoreTakeoffAction.takeoffCommitFailure());
      expect(emits.length).toEqual(1);
    });
  });
});
