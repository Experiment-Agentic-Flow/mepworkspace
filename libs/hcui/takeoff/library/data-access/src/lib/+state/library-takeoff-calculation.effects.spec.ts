import { TestBed } from '@angular/core/testing';
import {
  broadcastEvents,
  SharedTakeoffFacade,
  takeoffPriceCalculated,
} from '@hcworkspace/hcui/takeoff/shared/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { of, ReplaySubject } from 'rxjs';
import { LibraryTakeoffCalculationEffects } from './library-takeoff-calculation.effects';
import { MockService } from 'ng-mocks';

describe('LibraryTakeoffCalculationEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    const sharedTakeoffFacade = MockService(SharedTakeoffFacade);

    TestBed.configureTestingModule({
      providers: [
        LibraryTakeoffCalculationEffects,
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(LibraryTakeoffCalculationEffects);
    expect(subject).toBeTruthy();
  });

  describe('recalculatePricing$', () => {
    describe('On takeoffCountChanged action', () => {
      it('should take the updated quantity, calulate the total price and dispatch a takeoffPriceCalculated action containing the calculated price', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          pricing: {
            price: 10.32,
            priceQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffCountChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffPriceCalculated({ priceTotal: 72.24 })]);
      });
    });

    describe('On takeoffLengthChanged action', () => {
      it('should take the updated quantity, calulate the total price and dispatch a takeoffPriceCalculated action containing the calculated price', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          pricing: {
            price: 10.32,
            priceQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffPriceCalculated({ priceTotal: 72.24 })]);
      });
    });

    describe('calculateTotalPrice', () => {
      it('should return the calulated price to two decimal places if price, quantity aND priceQuantity are greater than 0', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          pricing: {
            price: 10.325786,
            priceQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffPriceCalculated({ priceTotal: 72.28 })]);
      });

      it('should return 0 if price is 0', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          pricing: {
            price: 0,
            priceQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffPriceCalculated({ priceTotal: 0 })]);
      });

      it('should return 0 if priceQuantity is 0', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          pricing: {
            price: 10.325786,
            priceQuantity: 0,
          },
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffPriceCalculated({ priceTotal: 0 })]);
      });

      it('should return 0 if quantity is 0', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          pricing: {
            price: 10.325786,
            priceQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 0 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffPriceCalculated({ priceTotal: 0 })]);
      });
    });
  });
});
