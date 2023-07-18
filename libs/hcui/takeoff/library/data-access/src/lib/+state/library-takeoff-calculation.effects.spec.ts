import { TestBed } from '@angular/core/testing';
import {
  broadcastEvents,
  SharedTakeoffFacade,
  takeoffLaborCalculated,
  takeoffPriceAndLaborCalculated,
  takeoffPriceCalculated,
} from '@hcworkspace/hcui/takeoff/shared/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import cloneDeep from 'lodash/cloneDeep';
import { MockService } from 'ng-mocks';
import { of, ReplaySubject } from 'rxjs';
import { LibraryTakeoffCalculationEffects } from './library-takeoff-calculation.effects';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import { LibraryTakeoffFacade } from './library-takeoff.facade';
import { initialState } from './library-takeoff.reducer';
import * as LibraryTakeoffQuery from './library-takeoff.selectors';

describe('LibraryTakeoffCalculationEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    const sharedTakeoffFacade = MockService(SharedTakeoffFacade);
    const libraryTakeoffFacade = MockService(LibraryTakeoffFacade, { contentCatalog$: of('') });

    TestBed.configureTestingModule({
      providers: [
        LibraryTakeoffCalculationEffects,
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
        { provide: LibraryTakeoffFacade, useFactory: () => libraryTakeoffFacade },
        provideMockActions(() => actions$),
        provideMockStore({ initialState: cloneDeep(initialState) }),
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
          catalog: '',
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

      it('should ignore count changes made for non library takeoff content', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: 'other-content-catalog',
          pricing: {
            price: 10.32,
            priceQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffCountChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits.length).toEqual(0);
      });
    });

    describe('On takeoffLengthChanged action', () => {
      it('should take the updated quantity, calulate the total price and dispatch a takeoffPriceCalculated action containing the calculated price', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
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

      it('should ignore length changes made for non library takeoff content', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: 'other-content-catalog',
          pricing: {
            price: 10.32,
            priceQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));

        expect(emits.length).toEqual(0);
      });
    });

    describe('calculateTotalPrice', () => {
      it('should return the calulated price to two decimal places if price, quantity AND priceQuantity are greater than 0', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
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
          catalog: '',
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
          catalog: '',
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
          catalog: '',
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

  describe('recalculateLabor$', () => {
    describe('On takeoffCountChanged action', () => {
      it('should take the updated quantity, calulate the total labor and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffCountChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 72.24 })]);
      });

      it('should ignore count changes made for non library takeoff content', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: 'other-content-catalog',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffCountChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);
        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits.length).toEqual(0);
      });
    });

    describe('On takeoffLengthChanged action', () => {
      it('should take the updated quantity, calulate the total labor and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 72.24 })]);
      });

      it('should ignore length changes made for non library takeoff content', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: 'other-content-catalog',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);
        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits.length).toEqual(0);
      });
    });

    describe('calculateTotalLabor', () => {
      it('should return the calulated labor to three decimal places if labor, quantity and laborQuantity are greater than 0', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 10.325786,
            laborQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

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
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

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
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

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
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 0 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 0 })]);
      });
    });
  });

  describe('recalculateLabor$', () => {
    describe('On takeoffCountChanged action', () => {
      it('should take the updated quantity, calulate the total labor and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffCountChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 72.24 })]);
      });

      it('should ignore count changes made for non library takeoff content', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: 'other-content-catalog',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffCountChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);
        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits.length).toEqual(0);
      });
    });

    describe('On takeoffLengthChanged action', () => {
      it('should take the updated quantity, calulate the total labor and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: '',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits).toEqual([takeoffLaborCalculated({ laborTotal: 72.24 })]);
      });

      it('should ignore length changes made for non library takeoff content', () => {
        const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
        sharedTakeoffFacade.activeTakeoff$ = of(<any>{
          catalog: 'other-content-catalog',
          labor: {
            labor: 10.32,
            laborQuantity: 5,
          },
        });
        actions$.next(broadcastEvents.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);
        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));

        expect(emits.length).toEqual(0);
      });
    });

    describe('calculateSelectedSizePriceLabor', () => {
      [
        { count: 1, length: 0 },
        { length: 1, count: 0 },
      ].forEach((testCase) => {
        it('should return the calulated price and labor for the size that was selected', () => {
          const storeMock = TestBed.inject(MockStore);
          storeMock.overrideSelector(LibraryTakeoffQuery.getSelectedSizePriceLabor, {
            size: '1x1',
            unitPrice: 123,
            laborHours: 5,
          });

          const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
          sharedTakeoffFacade.activeTakeoff$ = of(<any>{
            count: testCase.count,
            length: testCase.length,
            labor: {
              laborQuantity: 10,
            },
            pricing: {
              priceQuantity: 100,
            },
          });
          actions$.next(LibraryTakeoffAction.sizeSelected({ size: '1x1' }));
          const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

          const emits = [];
          effect.calculateSelectedSizePriceLabor$.subscribe((action) => emits.push(action));

          expect(emits).toEqual([
            takeoffPriceAndLaborCalculated({
              price: 123,
              priceQuantity: 100,
              priceTotal: 1.23,
              labor: 5,
              laborQuantity: 10,
              laborTotal: 0.5,
            }),
          ]);
        });
      });
    });
  });
});
