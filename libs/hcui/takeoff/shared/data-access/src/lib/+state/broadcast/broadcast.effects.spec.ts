import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { ReplaySubject } from 'rxjs';
import { takeoffCountUpdated, takeoffLengthUpdated } from '../takeoff-measure/takeoff-measure.actions';
import { updateLabor, updateLaborUnit, laborCleared, laborUnitCleared } from '../takeoff-labor/takeoff-labor.actions';
import { broadcastEvents } from './broadcast.actions';
import { BroadcastEffects } from './broadcast.effects';

describe('BroadcastEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [BroadcastEffects, provideMockActions(() => actions$)],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(BroadcastEffects);
    expect(subject).toBeTruthy();
  });

  describe('takeoffCountChanged$', () => {
    it('should dispatch a takeoffCountChanged action with the updated count from a takeoffCountUpdated action', () => {
      actions$.next(takeoffCountUpdated({ count: 35 }));
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffCountChanged$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([broadcastEvents.takeoffCountChanged({ updatedValue: 35 })]);
    });
  });

  describe('takeoffLengthChanged$', () => {
    it('should dispatch a takeoffLengthChanged action with the updated length from a takeoffLengthUpdated action', () => {
      actions$.next(takeoffLengthUpdated({ length: 35.23 }));
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffLengthChanged$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([broadcastEvents.takeoffLengthChanged({ updatedValue: 35.23 })]);
    });
  });

  describe('takeoffLaborChanged$', () => {
    it('should dispatch a takeoffLaborChanged action with the updated labor from a updateLabor action', () => {
      actions$.next(updateLabor({ labor: 5 }));
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffLaborChanged$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([broadcastEvents.takeoffLaborChanged({ updatedValue: 5 })]);
    });
  });

  describe('takeoffLaborUnitChanged$', () => {
    it('should dispatch a takeoffLaborUnitChanged action with the updated labor from a updateLaborUnit action', () => {
      actions$.next(updateLaborUnit({ laborUnit: 5 }));
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffLaborUnitChanged$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([broadcastEvents.takeoffLaborUnitChanged({ updatedValue: 5 })]);
    });
  });

  describe('takeoffLaborCleared$', () => {
    it('should dispatch a takeoffLaborCleared action from a laborCleared action', () => {
      actions$.next(laborCleared());
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffLaborCleared$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([broadcastEvents.takeoffLaborCleared()]);
    });
  });

  describe('takeoffLaborUnitCleared$', () => {
    it('should dispatch a takeoffLaborUnitCleared action from a laborUnitCleared action', () => {
      actions$.next(laborUnitCleared());
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffLaborUnitCleared$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([broadcastEvents.takeoffLaborUnitCleared()]);
    });
  });
});
