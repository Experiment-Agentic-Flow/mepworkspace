import { TestBed } from '@angular/core/testing';
import {
  broadcastEvents,
  SharedTakeoffFacade,
  takeoffLaborCalculated,
  takeoffPriceCalculated,
} from '@hcworkspace/hcui/takeoff/shared/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { of, ReplaySubject } from 'rxjs';
import { CustomItemsTakeoffCalculationEffects } from './custom-items-takeoff-calculation.effects';
import { MockService } from 'ng-mocks';
import { CustomItemsTakeoffFacade } from './custom-items-takeoff.facade';

describe('CustomItemsTakeoffCalculationEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    const sharedTakeoffFacade = MockService(SharedTakeoffFacade);
    const customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade, { contentCatalog$: of('') });

    TestBed.configureTestingModule({
      providers: [
        CustomItemsTakeoffCalculationEffects,
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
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
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          pricing: {
            price: 10.32,
            priceQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffCountChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffPriceCalculated({ priceTotal: 72.24 })]);
      });

      it('should ignore count changes made for non customItems takeoff content', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: 'other-content-catalog',
          pricing: {
            price: 10.32,
            priceQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffCountChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits.length).toEqual(0);
      });
    });

    describe('On takeoffLengthChanged action', () => {
      it('should take the updated quantity, calculate the total price and dispatch a takeoffPriceCalculated action containing the calculated price', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          pricing: {
            price: 10.32,
            priceQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffPriceCalculated({ priceTotal: 72.24 })]);
      });

      it('should ignore length changes made for non customItems takeoff content', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: 'other-content-catalog',
          pricing: {
            price: 10.32,
            priceQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits.length).toEqual(0);
      });
    });

    describe('calculateTotalPrice', () => {
      it('should return the calculated price to two decimal places if price, quantity AND priceQuantity are greater than 0', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          pricing: {
            price: 10.325786,
            priceQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffPriceCalculated({ priceTotal: 72.28 })]);
      });

      it('should return 0 if price is 0', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          pricing: {
            price: 0,
            priceQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffPriceCalculated({ priceTotal: 0 })]);
      });

      it('should return 0 if priceQuantity is 0', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          pricing: {
            price: 10.325786,
            priceQuantity: 0,
          },
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffPriceCalculated({ priceTotal: 0 })]);
      });

      it('should return 0 if quantity is 0', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          pricing: {
            price: 10.325786,
            priceQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 0 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffPriceCalculated({ priceTotal: 0 })]);
      });
    });
  });

  describe('recalculateLabor$', () => {
    describe('On takeoffCountChanged action', () => {
      it('should calculate the total labor and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
          count: 35
        });
        actions$.next(broadcastEvents.takeoffCountChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 72.24 })]);
      });

      it('should ignore count changes made for non customItems takeoff content', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: 'other-content-catalog',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
          count: 35
        });
        actions$.next(broadcastEvents.takeoffCountChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);
        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits.length).toEqual(0);
      });
    });

    describe('On takeoffLengthChanged action', () => {
      it('should calculate the total labor and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
          length: 35
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 72.24 })]);
      });

      it('should ignore length changes made for non customItems takeoff content', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: 'other-content-catalog',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
          length: 35
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);
        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits.length).toEqual(0);
      });
    });

    describe('On takeoffLaborChanged action', () => {
      it('should calculate the total labor for count based items and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
          count: 35
        });
        actions$.next(broadcastEvents.takeoffLaborChanged({ updatedValue: 10.32 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 72.24 })]);
      });

      it('should calculate the total labor for length based items and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
          length: 35
        });
        actions$.next(broadcastEvents.takeoffLaborChanged({ updatedValue: 10.32 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 72.24 })]);
      });
    });

    describe('On takeoffLaborUnitChanged action', () => {
      it('should calculate the total labor for count based items and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
          count: 35
        });
        actions$.next(broadcastEvents.takeoffLaborUnitChanged({ updatedValue: 5 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 72.24 })]);
      });

      it('should calculate the total labor for length based items and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
          length: 35
        });
        actions$.next(broadcastEvents.takeoffLaborUnitChanged({ updatedValue: 5 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 72.24 })]);
      });
    });

    describe('On takeoffLaborCleared action', () => {
      it('should calculate the total labor for count based items and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
          count: 35
        });
        actions$.next(broadcastEvents.takeoffLaborCleared());
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 72.24 })]);
      });

      it('should calculate the total labor for length based items and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
          length: 35
        });
        actions$.next(broadcastEvents.takeoffLaborCleared());
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 72.24 })]);
      });
    });

    describe('On takeoffLaborUnitCleared action', () => {
      it('should calculate the total labor for count based items and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
          count: 35
        });
        actions$.next(broadcastEvents.takeoffLaborUnitCleared());
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 72.24 })]);
      });

      it('should calculate the total labor for length based items and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
          length: 35
        });
        actions$.next(broadcastEvents.takeoffLaborUnitCleared());
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 72.24 })]);
      });
    });

    describe('calculateTotalLabor', () => {
      it('should return the calculated labor to three decimal places if labor, quantity and laborQuantity are greater than 0', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 10.325786,
            laborQuantity: 5,
          },
          count: 35
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 72.281 })]);
      });

      it('should return 0 if labor is 0', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 0,
            laborQuantity: 5,
          },
          count: 35
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 0 })]);
      });

      it('should return 0 if laborQuantity is 0', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 10.325786,
            laborQuantity: 0,
          },
          count: 35
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 0 })]);
      });

      it('should return 0 if quantity is 0', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 10.325786,
            laborQuantity: 5,
          },
          count: 0
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 0 }));
        const effect = TestBed.inject(CustomItemsTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 0 })]);
      });
    });
  });
});
