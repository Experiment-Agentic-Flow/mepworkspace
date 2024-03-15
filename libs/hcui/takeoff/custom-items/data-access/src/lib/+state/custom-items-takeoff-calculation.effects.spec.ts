import { TestBed } from '@angular/core/testing';
import {
  CoreTakeoffBroadcast,
  CoreTakeoffFacade,
  CoreTakeoffAction,
} from '@hcworkspace/hcui/takeoff/core/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { of, ReplaySubject } from 'rxjs';
import { CustomItemsTakeoffCalculationEffects } from './custom-items-takeoff-calculation.effects';
import { MockService } from 'ng-mocks';
import { CustomItemsTakeoffFacade } from './custom-items-takeoff.facade';

import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';

describe('CustomItemsTakeoffCalculationEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    const coreTakeoffFacade = MockService(CoreTakeoffFacade);
    const customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade, { contentCatalog$: of('') });

    TestBed.configureTestingModule({
      providers: [
        CustomItemsTakeoffCalculationEffects,
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
        { provide: CustomItemsTakeoffFacade, useFactory: () => customItemsTakeoffFacade },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(CustomItemsTakeoffCalculationEffects);
    expect(subject).toBeTruthy();
  });

  describe('recalculatePricing$', () => {
    describe('On takeoffCountChanged action', () => {
      it('should take the updated quantity, calculate the total price and dispatch a takeoffPriceCalculated action containing the calculated price', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          pricing: {
            price: 10.32,
            priceQuantity: 5,
          },
        });
        actions$.next(CoreTakeoffBroadcast.takeoffCountChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([CoreTakeoffAction.priceTotalCalculated({ priceTotal: 72.24 })]);
      });

      it('should ignore count changes made for non customItems takeoff content', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: 'other-content-catalog',
          pricing: {
            price: 10.32,
            priceQuantity: 5,
          },
        });
        actions$.next(CoreTakeoffBroadcast.takeoffCountChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits.length).toEqual(0);
      });
    });

    describe('On takeoffLengthChanged action', () => {
      it('should take the updated quantity, calculate the total price and dispatch a takeoffPriceCalculated action containing the calculated price', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          pricing: {
            price: 10.32,
            priceQuantity: 5,
          },
        });
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([CoreTakeoffAction.priceTotalCalculated({ priceTotal: 72.24 })]);
      });

      it('should ignore length changes made for non customItems takeoff content', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: 'other-content-catalog',
          pricing: {
            price: 10.32,
            priceQuantity: 5,
          },
        });
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits.length).toEqual(0);
      });
    });

    describe('On takeoffPriceChanged/takeoffPriceCleared action', () => {
      [CoreTakeoffBroadcast.takeoffPriceChanged({ updatedValue: 35 }), CoreTakeoffBroadcast.takeoffPriceCleared].forEach(
        (action) => {
          it('should calculate the total price and dispatch a takeoffPriceCalculated action containing the calculated price', () => {
            const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
            coreTakeoffFacade.activeTakeoff$ = of(<any>{
              catalog: '',
              pricing: {
                price: 10,
                priceQuantity: 5,
              },
              count: 2,
            });
            actions$.next(action);
            const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

            const emits = [];
            effect.recalculateTotalPriceOnPricingChange$.subscribe((action) => emits.push(action));

            expect(emits).toEqual([CoreTakeoffAction.priceTotalCalculated({ priceTotal: 4 })]);
          });
        }
      );
    });

    describe('On takeoffPriceQuantityChanged/takeoffPriceQuantityCleared action', () => {
      [
        CoreTakeoffBroadcast.takeoffPriceQuantityChanged({ updatedValue: 35 }),
        CoreTakeoffBroadcast.takeoffPriceQuantityCleared,
      ].forEach((action) => {
        it('should calculate the total price and dispatch a takeoffPriceCalculated action containing the calculated price', () => {
          const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
          coreTakeoffFacade.activeTakeoff$ = of(<any>{
            catalog: '',
            pricing: {
              price: 10,
              priceQuantity: 5,
            },
            length: 2,
          });
          actions$.next(action);
          const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

          const emits = [];
          effect.recalculateTotalPriceOnPricingChange$.subscribe((action) => emits.push(action));

          expect(emits).toEqual([CoreTakeoffAction.priceTotalCalculated({ priceTotal: 4 })]);
        });
      });
    });

    describe('On CoreTakeoffAction.pricingLoaded action', () => {
      it('should calculate the total price and dispatch a takeoffPriceCalculated action containing the calculated price', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          pricing: {
            price: 10,
            priceQuantity: 5,
          },
          length: 2,
        });
        actions$.next(CoreTakeoffAction.pricingLoaded);
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateTotalPriceOnPricingChange$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([CoreTakeoffAction.priceTotalCalculated({ priceTotal: 4 })]);
      });
    });

    describe('calculateTotalPrice', () => {
      it('should return the calculated price to two decimal places if price, quantity AND priceQuantity are greater than 0', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          pricing: {
            price: 10.325786,
            priceQuantity: 5,
          },
        });
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([CoreTakeoffAction.priceTotalCalculated({ priceTotal: 72.28 })]);
      });

      it('should return 0 if price is 0', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          pricing: {
            price: 0,
            priceQuantity: 5,
          },
        });
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([CoreTakeoffAction.priceTotalCalculated({ priceTotal: 0 })]);
      });

      it('should return 0 if priceQuantity is 0', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          pricing: {
            price: 10.325786,
            priceQuantity: 0,
          },
        });
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([CoreTakeoffAction.priceTotalCalculated({ priceTotal: 0 })]);
      });

      it('should return 0 if quantity is 0', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          pricing: {
            price: 10.325786,
            priceQuantity: 5,
          },
        });
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 0 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([CoreTakeoffAction.priceTotalCalculated({ priceTotal: 0 })]);
      });
    });
  });

  describe('recalculateLabor$', () => {
    [
      CoreTakeoffBroadcast.takeoffCountChanged,
      CoreTakeoffBroadcast.takeoffLaborChanged,
      CoreTakeoffBroadcast.takeoffLaborUnitChanged,
      CoreTakeoffBroadcast.takeoffLaborCleared,
      CoreTakeoffBroadcast.takeoffLaborUnitCleared,
    ].forEach((testCase) => {
      it('should recalculate the total labor for count based items and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of({
          catalog: '',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
          count: 35,
        } as ActiveTakeoff);

        actions$.next(testCase);
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([CoreTakeoffAction.laborTotalCalculated({ laborTotal: 72.24 })]);
      });
    });

    [
      CoreTakeoffBroadcast.takeoffCountChanged,
      CoreTakeoffBroadcast.takeoffLaborChanged,
      CoreTakeoffBroadcast.takeoffLaborUnitChanged,
      CoreTakeoffBroadcast.takeoffLaborCleared,
      CoreTakeoffBroadcast.takeoffLaborUnitCleared,
    ].forEach((testCase) => {
      it('should recalculate the total labor for length based items and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of({
          catalog: '',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
          length: 35,
        } as ActiveTakeoff);

        actions$.next(testCase);
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([CoreTakeoffAction.laborTotalCalculated({ laborTotal: 72.24 })]);
      });
    });

    it('should recalculate the total labor when loaded and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      coreTakeoffFacade.activeTakeoff$ = of({
        catalog: '',
        labor: {
          labor: 10.32,
          laborQuantity: 5,
        },
        count: 35,
      } as ActiveTakeoff);

      actions$.next(CoreTakeoffAction.laborLoaded);
      const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

      const emits = [];
      effect.recalculateLabor$.subscribe((action) => emits.push(action));

      expect(emits).toEqual([CoreTakeoffAction.laborTotalCalculated({ laborTotal: 72.24 })]);
    });

    it('should ignore count changes made for non customItems takeoff content', () => {
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      coreTakeoffFacade.activeTakeoff$ = of({
        catalog: 'other-content-catalog',
        labor: {
          labor: 10.32,
          laborQuantity: 5,
        },
        count: 35,
      } as ActiveTakeoff);
      actions$.next(CoreTakeoffBroadcast.takeoffCountChanged({ updatedValue: 35 }));
      const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);
      const emits = [];
      effect.recalculateLabor$.subscribe((action) => emits.push(action));

      expect(emits.length).toEqual(0);
    });

    describe('takeoffLaborCalculated', () => {
      it('should return the calculated labor to three decimal places if labor, quantity and laborQuantity are greater than 0', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of({
          catalog: '',
          labor: {
            labor: 10.325786,
            laborQuantity: 5,
          },
          length: 35,
        } as ActiveTakeoff);
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([CoreTakeoffAction.laborTotalCalculated({ laborTotal: 72.281 })]);
      });

      it('should return 0 if labor is 0', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of({
          catalog: '',
          labor: {
            labor: 0,
            laborQuantity: 5,
          },
          length: 35,
        } as ActiveTakeoff);
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([CoreTakeoffAction.laborTotalCalculated({ laborTotal: 0 })]);
      });

      it('should return 0 if laborQuantity is 0', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of({
          catalog: '',
          labor: {
            labor: 10.325786,
            laborQuantity: 0,
          },
          length: 35,
        } as ActiveTakeoff);
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([CoreTakeoffAction.laborTotalCalculated({ laborTotal: 0 })]);
      });

      it('should return 0 if quantity is 0', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of({
          catalog: '',
          labor: {
            labor: 10.325786,
            laborQuantity: 5,
          },
          length: 0,
        } as ActiveTakeoff);
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 0 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([CoreTakeoffAction.laborTotalCalculated({ laborTotal: 0 })]);
      });
    });
  });
});
