import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { ReplaySubject } from 'rxjs';
import { takeoffCountUpdated, takeoffLengthUpdated } from '../takeoff-measure/takeoff-measure.actions';
import { updateLabor, updateLaborUnit, laborCleared, laborUnitCleared } from '../takeoff-labor/takeoff-labor.actions';
import { broadcastEvents } from './broadcast.actions';
import { BroadcastEffects } from './broadcast.effects';
import { takeoffPriceUpdated, takeoffPriceQuantityUpdated, takeoffPriceCleared, takeoffPriceQuantityCleared,  } from '../takeoff-pricing/takeoff-pricing.actions'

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
  
  describe('takeoffPriceChanged$', () => {
    it('should dispatch a takeoffPriceChanged action with the updated price from a takeoffPriceUpdated action', () => {
      actions$.next(takeoffPriceUpdated({ price: 35.23 }));
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffPriceChanged$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([broadcastEvents.takeoffPriceChanged({ updatedValue: 35.23 })]);
    });
  });
  
  describe('takeoffPriceQuantityChanged$', () => {
    it('should dispatch a takeoffPriceQuantityChanged action with the updated price quantity from a takeoffPriceQuantityUpdated action', () => {
      actions$.next(takeoffPriceQuantityUpdated({ priceQuantity: 35.23 }));
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffPriceQuantityChanged$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([broadcastEvents.takeoffPriceQuantityChanged({ updatedValue: 35.23 })]);
    });
  });
  
  describe('takeoffPriceCleared$', () => {
    it('should dispatch a takeoffPriceCleared action with the updated price from a takeoffPriceCleared action', () => {
      actions$.next(broadcastEvents.takeoffPriceCleared());
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffPriceCleared$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([broadcastEvents.takeoffPriceCleared()]);
    });
  });
  
  describe('takeoffPriceQuantityCleared$', () => {
    it('should dispatch a takeoffPriceQuantityCleared action with the updated price quantity from a takeoffPriceQuantityCleared action', () => {
      actions$.next(takeoffPriceQuantityCleared());
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffPriceQuantityCleared$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([broadcastEvents.takeoffPriceQuantityCleared()]);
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
