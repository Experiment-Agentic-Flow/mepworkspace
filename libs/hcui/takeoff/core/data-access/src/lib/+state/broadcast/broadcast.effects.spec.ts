import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { ReplaySubject } from 'rxjs';
import * as TakeoffLaborAction from '../takeoff-labor/takeoff-labor.actions';
import * as TakeoffMeasureAction from '../takeoff-measure/takeoff-measure.actions';
import * as TakeoffPricingAction from '../takeoff-pricing/takeoff-pricing.actions';
import * as BroadcastEvent from './broadcast.actions';
import { BroadcastEffects } from './broadcast.effects';
import * as CoreTakeoffAction from '../core-takeoff.actions';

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
    [
      TakeoffMeasureAction.countUpdated({ quantity: 35 }),
      CoreTakeoffAction.updateTakeoffCount({ quantity: 35 }),
    ].forEach((testAction) => {
      it('should notify consumers that the takeoff count has changed with the updated quantity', () => {
        actions$.next(testAction);
        const effect = TestBed.inject(BroadcastEffects);

        const emits = [];
        effect.takeoffCountChanged$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([BroadcastEvent.takeoffCountChanged({ updatedValue: 35 })]);
      });
    });
  });

  describe('takeoffLengthChanged$', () => {
    [
      TakeoffMeasureAction.lengthUpdated({ quantity: 35 }),
      CoreTakeoffAction.updateTakeoffLength({ quantity: 35 }),
    ].forEach((testAction) => {
      it('should notify consumers that the takeoff length has changed with the updated quantity', () => {
        actions$.next(testAction);
        const effect = TestBed.inject(BroadcastEffects);

        const emits = [];
        effect.takeoffLengthChanged$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([BroadcastEvent.takeoffLengthChanged({ updatedValue: 35 })]);
      });
    });
  });

  describe('takeoffPriceChanged$', () => {
    it('should dispatch a takeoffPriceChanged action with the updated price from a takeoffPriceUpdated action', () => {
      actions$.next(TakeoffPricingAction.priceUpdated({ price: 35.23 }));
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffPriceChanged$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([BroadcastEvent.takeoffPriceChanged({ updatedValue: 35.23 })]);
    });
  });

  describe('takeoffPriceQuantityChanged$', () => {
    it('should dispatch a takeoffPriceQuantityChanged action with the updated price quantity from a takeoffPriceQuantityUpdated action', () => {
      actions$.next(TakeoffPricingAction.priceQuantityUpdated({ priceQuantity: 35.23 }));
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffPriceQuantityChanged$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([BroadcastEvent.takeoffPriceQuantityChanged({ updatedValue: 35.23 })]);
    });
  });

  describe('takeoffPriceCleared$', () => {
    it('should dispatch a takeoffPriceCleared action with the updated price from a takeoffPriceCleared action', () => {
      actions$.next(TakeoffPricingAction.priceCleared());
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffPriceCleared$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([BroadcastEvent.takeoffPriceCleared()]);
    });
  });

  describe('takeoffPriceQuantityCleared$', () => {
    it('should dispatch a takeoffPriceQuantityCleared action with the updated price quantity from a takeoffPriceQuantityCleared action', () => {
      actions$.next(TakeoffPricingAction.priceQuantityCleared());
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffPriceQuantityCleared$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([BroadcastEvent.takeoffPriceQuantityCleared()]);
    });
  });

  describe('takeoffLaborChanged$', () => {
    it('should dispatch a takeoffLaborChanged action with the updated labor from a updateLabor action', () => {
      actions$.next(TakeoffLaborAction.laborHoursUpdated({ labor: 5 }));
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffLaborChanged$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([BroadcastEvent.takeoffLaborChanged({ updatedValue: 5 })]);
    });
  });

  describe('takeoffLaborUnitChanged$', () => {
    it('should dispatch a takeoffLaborUnitChanged action with the updated labor from a updateLaborUnit action', () => {
      actions$.next(TakeoffLaborAction.laborQuantityUpdated({ laborUnit: 5 }));
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffLaborUnitChanged$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([BroadcastEvent.takeoffLaborUnitChanged({ updatedValue: 5 })]);
    });
  });

  describe('takeoffLaborCleared$', () => {
    it('should dispatch a takeoffLaborCleared action from a laborCleared action', () => {
      actions$.next(TakeoffLaborAction.laborHoursCleared());
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffLaborCleared$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([BroadcastEvent.takeoffLaborCleared()]);
    });
  });

  describe('takeoffLaborUnitCleared$', () => {
    it('should dispatch a takeoffLaborUnitCleared action from a laborUnitCleared action', () => {
      actions$.next(TakeoffLaborAction.laborQuantityCleared());
      const effect = TestBed.inject(BroadcastEffects);

      const emits = [];
      effect.takeoffLaborUnitCleared$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([BroadcastEvent.takeoffLaborUnitCleared()]);
    });
  });
});
