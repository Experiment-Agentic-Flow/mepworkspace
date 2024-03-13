import { TestBed } from '@angular/core/testing';
import {
  CoreTakeoffBroadcast,
  CoreTakeoffFacade,
  CoreTakeoffAction
} from '@hcworkspace/hcui/takeoff/core/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import cloneDeep from 'lodash/cloneDeep';
import { MockService } from 'ng-mocks';
import { of, ReplaySubject } from 'rxjs';
import { LibraryTakeoffCalculationEffects } from './library-takeoff-calculation.effects';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import { initialState } from './library-takeoff.reducer';
import * as LibraryTakeoffQuery from './library-takeoff.selectors';

describe('LibraryTakeoffCalculationEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    const coreTakeoffFacade = MockService(CoreTakeoffFacade);

    TestBed.configureTestingModule({
      providers: [
        LibraryTakeoffCalculationEffects,
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
        provideMockActions(() => actions$),
        provideMockStore({ initialState: cloneDeep(initialState) }),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(LibraryTakeoffCalculationEffects);
    expect(subject).toBeTruthy();
  });

  describe('recalculatePricing$', () => {
    const getRecalculatePricingTakeoffState = () => {
      return {
        catalog: 'catalog',
        pricing: {
          price: 10.32,
          priceQuantity: 5,
        },
      } as any;
    };
    describe('On takeoffCountChanged action', () => {
      it('should take the updated quantity, calulate the total price and dispatch a takeoffPriceCalculated action containing the calculated price', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(getRecalculatePricingTakeoffState());
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(LibraryTakeoffQuery.getContentCatalog, 'catalog');

        // Act
        actions$.next(CoreTakeoffBroadcast.takeoffCountChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));
        expect(emits).toEqual([CoreTakeoffAction.priceTotalCalculated({ priceTotal: 72.24 })]);
      });

      it('should ignore count changes made for non library takeoff content', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of({
          ...getRecalculatePricingTakeoffState(),
          catalog: 'other-content-catalog',
        });
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(LibraryTakeoffQuery.getContentCatalog, 'catalog');

        // Act
        actions$.next(CoreTakeoffBroadcast.takeoffCountChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));
        expect(emits.length).toEqual(0);
      });
    });

    describe('On pricingLoaded action', () => {
      it(`should return the total price when the count is greater than 0`, () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(<any>{count: 35});
        
        // Act
        actions$.next(CoreTakeoffAction.pricingLoaded({ price: 10.32, priceQuantity: 5 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.pricingLoaded$.subscribe((action) => emits.push(action));
        expect(emits).toEqual([CoreTakeoffAction.priceTotalCalculated({ priceTotal: 72.24 })]);
      });

      it(`should return the total price when the length is greater than 0`, () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(<any>{length: 35});
        
        // Act
        actions$.next(CoreTakeoffAction.pricingLoaded({ price: 10.32, priceQuantity: 5 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.pricingLoaded$.subscribe((action) => emits.push(action));
        expect(emits).toEqual([CoreTakeoffAction.priceTotalCalculated({ priceTotal: 72.24 })]);
      });

      it('should ignore if count and length is 0', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(<any>{count: 0, length: 0});
        
        // Act
        actions$.next(CoreTakeoffAction.pricingLoaded({ price: 10.32, priceQuantity: 5 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);
        // Assert
        const emits = [];
        effect.pricingLoaded$.subscribe((action) => emits.push(action));
        expect(emits.length).toEqual(0);
      });
    });

    describe('On laborLoaded action', () => {
      it(`should return the total labor when the count is greater than 0`, () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(<any>{count: 35});
        
        // Act
        actions$.next(CoreTakeoffAction.laborLoaded({ labor: 10.32, laborQuantity: 5 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.laborLoaded$.subscribe((action) => emits.push(action));
        expect(emits).toEqual([CoreTakeoffAction.laborTotalCalculated({ laborTotal: 72.24 })]);
      });

      it(`should return the total labor when the length is greater than 0`, () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(<any>{length: 35});
        
        // Act
        actions$.next(CoreTakeoffAction.laborLoaded({ labor: 10.32, laborQuantity: 5 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.laborLoaded$.subscribe((action) => emits.push(action));
        expect(emits).toEqual([CoreTakeoffAction.laborTotalCalculated({ laborTotal: 72.24 })]);
      });

      it('should ignore if count and length is 0', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(<any>{count: 0, length: 0});
        
        // Act
        actions$.next(CoreTakeoffAction.laborLoaded({ labor: 10.32, laborQuantity: 5 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);
        // Assert
        const emits = [];
        effect.laborLoaded$.subscribe((action) => emits.push(action));
        expect(emits.length).toEqual(0);
      });
    });

    describe('On takeoffLengthChanged action', () => {
      it('should take the updated quantity, calulate the total price and dispatch a takeoffPriceCalculated action containing the calculated price', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(getRecalculatePricingTakeoffState());
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(LibraryTakeoffQuery.getContentCatalog, 'catalog');

        // Act
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));
        expect(emits).toEqual([CoreTakeoffAction.priceTotalCalculated({ priceTotal: 72.24 })]);
      });

      it('should ignore length changes made for non library takeoff content', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of({
          ...getRecalculatePricingTakeoffState(),
          catalog: 'other-content-catalog',
        });

        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(LibraryTakeoffQuery.getContentCatalog, 'catalog');

        // Act
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));
        expect(emits.length).toEqual(0);
      });
    });

    describe('calculateTotalPrice', () => {
      it('should return the calulated price to two decimal places if price, quantity AND priceQuantity are greater than 0', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const takeoffState = getRecalculatePricingTakeoffState();
        takeoffState.pricing.price = 10.325786;
        coreTakeoffFacade.activeTakeoff$ = of(takeoffState);

        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(LibraryTakeoffQuery.getContentCatalog, 'catalog');

        // Act
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));
        expect(emits).toEqual([CoreTakeoffAction.priceTotalCalculated({ priceTotal: 72.28 })]);
      });

      it('should return 0 if price is 0', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const takeoffState = getRecalculatePricingTakeoffState();
        takeoffState.pricing.price = 0;
        coreTakeoffFacade.activeTakeoff$ = of(takeoffState);

        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(LibraryTakeoffQuery.getContentCatalog, 'catalog');

        // Act
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));
        expect(emits).toEqual([CoreTakeoffAction.priceTotalCalculated({ priceTotal: 0 })]);
      });

      it('should return 0 if priceQuantity is 0', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const takeoffState = getRecalculatePricingTakeoffState();
        takeoffState.pricing.priceQuantity = 0;
        coreTakeoffFacade.activeTakeoff$ = of(takeoffState);

        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(LibraryTakeoffQuery.getContentCatalog, 'catalog');

        // Act
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));
        expect(emits).toEqual([CoreTakeoffAction.priceTotalCalculated({ priceTotal: 0 })]);
      });

      it('should return 0 if quantity is 0', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(getRecalculatePricingTakeoffState());
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(LibraryTakeoffQuery.getContentCatalog, 'catalog');

        // Act
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 0 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.recalculatePricing$.subscribe((action) => emits.push(action));
        expect(emits).toEqual([CoreTakeoffAction.priceTotalCalculated({ priceTotal: 0 })]);
      });
    });
  });

  describe('recalculateLabor$', () => {
    const getRecalculateLaborTakeoffState = () => {
      return {
        catalog: 'catalog',
        labor: {
          labor: 10.32,
          laborQuantity: 5,
        },
      } as any;
    };

    describe('On takeoffCountChanged action', () => {
      it('should take the updated quantity, calulate the total labor and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(getRecalculateLaborTakeoffState());
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(LibraryTakeoffQuery.getContentCatalog, 'catalog');

        // Act
        actions$.next(CoreTakeoffBroadcast.takeoffCountChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));
        expect(emits).toEqual([CoreTakeoffAction.laborTotalCalculated({ laborTotal: 72.24 })]);
      });

      it('should ignore count changes made for non library takeoff content', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of({
          ...getRecalculateLaborTakeoffState(),
          catalog: 'other-content-catalog',
        });
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(LibraryTakeoffQuery.getContentCatalog, 'catalog');

        // Act
        actions$.next(CoreTakeoffBroadcast.takeoffCountChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));
        expect(emits.length).toEqual(0);
      });
    });

    describe('On takeoffLengthChanged action', () => {
      it('should take the updated quantity, calulate the total labor and dispatch a takeoffLaborCalculated action containing the calculated labor', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(getRecalculateLaborTakeoffState());
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(LibraryTakeoffQuery.getContentCatalog, 'catalog');

        // Act
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));
        expect(emits).toEqual([CoreTakeoffAction.laborTotalCalculated({ laborTotal: 72.24 })]);
      });

      it('should ignore length changes made for non library takeoff content', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of({
          ...getRecalculateLaborTakeoffState(),
          catalog: 'other-content-catalog',
        });
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(LibraryTakeoffQuery.getContentCatalog, 'catalog');

        // Act
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));
        expect(emits.length).toEqual(0);
      });
    });

    describe('calculateTotalLabor', () => {
      it('should return the calulated labor to three decimal places if labor, quantity and laborQuantity are greater than 0', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const takeoffState = getRecalculateLaborTakeoffState();
        takeoffState.labor.labor = 10.325786;
        coreTakeoffFacade.activeTakeoff$ = of(takeoffState);
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(LibraryTakeoffQuery.getContentCatalog, 'catalog');

        // Act
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));
        expect(emits).toEqual([CoreTakeoffAction.laborTotalCalculated({ laborTotal: 72.281 })]);
      });

      it('should return 0 if labor is 0', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const takeoffState = getRecalculateLaborTakeoffState();
        takeoffState.labor.labor = 0;
        coreTakeoffFacade.activeTakeoff$ = of(takeoffState);
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(LibraryTakeoffQuery.getContentCatalog, 'catalog');

        // Act
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));
        expect(emits).toEqual([CoreTakeoffAction.laborTotalCalculated({ laborTotal: 0 })]);
      });

      it('should return 0 if laborQuantity is 0', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const takeoffState = getRecalculateLaborTakeoffState();
        takeoffState.labor.laborQuantity = 0;
        coreTakeoffFacade.activeTakeoff$ = of(takeoffState);
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(LibraryTakeoffQuery.getContentCatalog, 'catalog');

        // Act
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 35 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));
        expect(emits).toEqual([CoreTakeoffAction.laborTotalCalculated({ laborTotal: 0 })]);
      });

      it('should return 0 if quantity is 0', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(getRecalculateLaborTakeoffState());
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(LibraryTakeoffQuery.getContentCatalog, 'catalog');

        // Act
        actions$.next(CoreTakeoffBroadcast.takeoffLengthChanged({ updatedValue: 0 }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.recalculateLabor$.subscribe((action) => emits.push(action));
        expect(emits).toEqual([CoreTakeoffAction.laborTotalCalculated({ laborTotal: 0 })]);
      });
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

        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of(<any>{
          count: testCase.count,
          length: testCase.length,
          labor: {
            laborQuantity: 10,
          },
          pricing: {
            priceQuantity: 100,
          },
        });

        // Act
        actions$.next(LibraryTakeoffAction.sizeSelected({ size: '1x1' }));
        const effect = TestBed.inject(LibraryTakeoffCalculationEffects);

        // Assert
        const emits = [];
        effect.calculateSelectedSizePriceLabor$.subscribe((action) => emits.push(action));
        expect(emits).toEqual([
          CoreTakeoffAction.priceAndLaborCalculated({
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
