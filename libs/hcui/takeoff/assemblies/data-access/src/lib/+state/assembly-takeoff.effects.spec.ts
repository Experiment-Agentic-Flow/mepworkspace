import { TestBed } from '@angular/core/testing';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as SharedTakeoffAction from '@hcworkspace/hcui/takeoff/shared/data-access';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import { AssemblyTakeoffDataAccessStateServiceInterface } from '../application-services/state.service';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import { AssemblyTakeoffEffects } from './assembly-takeoff.effects';
import { AssemblyTakeoffFacade } from './assembly-takeoff.facade';
import { AssemblyTakeoffService } from '../services/assembly-takeoff.service';
import { MockService } from 'ng-mocks';
import { AssemblyPriceLabor } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { hot, cold, getTestScheduler } from 'jasmine-marbles';
import { AssemblyTakeoffPartialState, AssemblyTakeoffState } from './assembly-takeoff.reducer';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';

describe('AssemblyTakeoffEffects', () => {
  let actions$: Observable<Action>;
  let assemblyTakeoffFacade: AssemblyTakeoffFacade;
  let assemblyTakeoffService: AssemblyTakeoffService;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    let mockStateService = {
      contentProviders$: [],
    };

    assemblyTakeoffFacade = MockService(AssemblyTakeoffFacade, {
      assemblyCount$: of(0),
      assemblyLength$: of(0),
      assemblyItems$: of([<any>{}]),
    });

    assemblyTakeoffService = MockService(AssemblyTakeoffService, {
      calculateLengthCountAssemblyPriceLabor: (length, count, items) => {
        return of(<AssemblyPriceLabor>{
          unitPrice: 1,
          totalPrice: 11,
          unitLabor: 2,
          totalLabor: 22,
        });
      },
    });

    let initialState = {} as any;

    TestBed.configureTestingModule({
      providers: [
        AssemblyTakeoffEffects,
        { provide: AssemblyTakeoffDataAccessStateServiceInterface, useFactory: () => mockStateService },
        { provide: AssemblyTakeoffFacade, useFactory: () => assemblyTakeoffFacade },
        { provide: AssemblyTakeoffService, useFactory: () => assemblyTakeoffService },
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyTakeoffEffects);
    expect(subject).toBeTruthy();
  });

  describe('contentLoading$', () => {
    it('should dispatch a contentLoading action when content has been selected for takeoff', () => {
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
      actions$ = of(AssemblyTakeoffAction.contentSelected(selectedContent));
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.contentLoading$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(SharedTakeoffAction.takeoffContentLoading(selectedContent));
    });
  });

  describe('loadContent$', () => {
    it('should load additional content details from the correct provider when content has been selected for takeoff', () => {
      const expectedProvider = {
        providerKey: 'test-catalog',
        getContentDetails: jasmine.createSpy('getContentDetails').and.returnValue(of({})),
      };

      const mockStateService = TestBed.inject(AssemblyTakeoffDataAccessStateServiceInterface);
      mockStateService.contentProviders$ = of([
        expectedProvider,
        { providerKey: 'other-provider', getContentDetails: () => undefined },
      ] as any);

      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
      actions$ = of(AssemblyTakeoffAction.contentSelected(selectedContent));
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      // Act
      effect.loadContent$.subscribe();

      // Assert
      expect(expectedProvider.getContentDetails).toHaveBeenCalled();
    });

    it('should dispatch a content details loaded action containing the loaded details', () => {
      const contentDetails = {
        catalog: 'test-catalog',
        itemId: 'item-id',
        catalogNumber: 'cat-no',
        itemDescription: 'assembly',
        measureType: ItemMeasureType.Count,
        manufacturerName: 'Trimble',
      };

      const expectedProvider = {
        providerKey: 'test-catalog',
        getContentDetails: () => of(contentDetails),
      };

      const mockStateService = TestBed.inject(AssemblyTakeoffDataAccessStateServiceInterface);
      mockStateService.contentProviders$ = of([expectedProvider] as any);

      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id' };
      actions$ = of(AssemblyTakeoffAction.contentSelected(selectedContent));
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      // Act
      const emits = [];
      effect.loadContent$.subscribe((action) => emits.push(action));

      // Assert
      expect(emits[0]).toEqual(AssemblyTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
    });

    it('should dispatch a takeoff content loading failure action when failing to load content', () => {
      const mockError = {
        status: 0,
        message: 'A error happened',
      };
      const expectedProvider = {
        providerKey: 'test-catalog',
        getContentDetails: () => throwError(mockError),
      };

      const mockStateService = TestBed.inject(AssemblyTakeoffDataAccessStateServiceInterface);
      mockStateService.contentProviders$ = of([expectedProvider] as any);

      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id' };
      actions$ = of(AssemblyTakeoffAction.contentSelected(selectedContent));
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      // Act
      const emits = [];
      effect.loadContent$.subscribe((action) => emits.push(action));

      // Assert
      expect(emits[0]).toEqual(SharedTakeoffAction.takeoffContentLoadingFailure({ error: mockError }));
    })
  });

  describe('takeoffDetails$', () => {
    it('should map content details loaded action into takeoff details loaded action', () => {
      const contentDetails = {
        catalog: 'test-catalog',
        itemId: 'item-id',
        catalogNumber: 'cat-no',
        itemDescription: 'assembly',
        measureType: ItemMeasureType.Count,
        manufacturerName: 'Trimble',
      };
      actions$ = of(AssemblyTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      const emits = [];
      effect.takeoffDetails$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        SharedTakeoffAction.takeoffDetailsLoaded({
          details: {
            catalog: 'test-catalog',
            itemId: 'item-id',
            catalogNumber: 'cat-no',
            description: 'assembly',
            measureType: ItemMeasureType.Count,
            manufacturer: 'Trimble',
          } as any,
        })
      );
    });
  });

  describe('assemblyDetails$', () => {
    it('should map content details loaded action into assembly details loaded action', () => {
      const contentDetails = {
        assemblyType: AssemblyType.LengthAndCount,
      };
      actions$ = of(AssemblyTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      const emits = [];
      effect.assemblyDetails$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        AssemblyTakeoffAction.assemblyDetailsLoaded({
          details: {
            assemblyType: AssemblyType.LengthAndCount,
            assemblyItems: undefined,
          },
        })
      );
    });
  });

  describe('generateLineItem$', () => {
    it('should dispatch the takeoff orchestrator generateLineItem action', () => {
      const store = TestBed.inject(Store) as MockStore<AssemblyTakeoffPartialState>;
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === AssemblyTakeoffQuery.getAssemblyTakeoffState) {
          return of({} as AssemblyTakeoffState);
        }
      });
      actions$ = of(AssemblyTakeoffAction.takeoffCommitted);
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      const emits = [];
      effect.generateLineItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(jasmine.objectContaining(TakeoffOrchestratorAction.generateLineItem({} as any)));
    });
  });

  describe('calculateAssemblyPriceLabor$', () => {
    it('should call assemblyTakeoffService and dispatch SharedTakeoffActions.takeoffPriceAndLaborCalculated on success', () => {
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor').and.callThrough();

      const effect = TestBed.inject(AssemblyTakeoffEffects);

      const scheduler = getTestScheduler();
      scheduler.run(() => {
        const actions = 'a 200ms a b';
        const expected = '100ms a - 200ms b';

        actions$ = hot(actions, {
          a: AssemblyTakeoffAction.assemblyCountChanged({ count: 2 }),
          b: AssemblyTakeoffAction.assemblyCountChanged({ count: 4 }),
        });

        expect(effect.calculateAssemblyPriceLabor$).toBeObservable(
          cold(expected, {
            a: SharedTakeoffAction.takeoffPriceAndLaborCalculated({
              price: 1,
              priceQuantity: 1,
              priceTotal: 11,
              labor: 2,
              laborQuantity: 1,
              laborTotal: 22,
            }),
            b: SharedTakeoffAction.takeoffPriceAndLaborCalculated({
              price: 1,
              priceQuantity: 1,
              priceTotal: 11,
              labor: 2,
              laborQuantity: 1,
              laborTotal: 22,
            }),
          })
        );
      });

      expect(assemblyTakeoffService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledTimes(2);
    });

    it(`should call assemblyTakeoffService 
    and dispatch SharedTakeoffActions.takeoffPriceAndLaborCalculated on success when an assembly item is deleted`, () => {
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor').and.callThrough();
      const assemblyTakeoffFacade = TestBed.inject(AssemblyTakeoffFacade);
      assemblyTakeoffFacade.assemblyItems$ = of(<any>[{itemId: 5678}])
      assemblyTakeoffFacade.assemblyCount$ = of(5);
      assemblyTakeoffFacade.assemblyLength$ = of(10.56);
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      const scheduler = getTestScheduler();
      scheduler.run(() => {
        const actions =  'a 200ms a b';
        const expected = '100ms a - 200ms b';

        actions$ = hot(actions, {
          a: AssemblyTakeoffAction.assemblyItemDeleted({itemId: "1234"}),
          b: AssemblyTakeoffAction.assemblyItemDeleted({itemId: "1234"}),
        });

        

        expect(effect.calculateAssemblyPriceLabor$).toBeObservable(cold(expected, {
          a: SharedTakeoffAction.takeoffPriceAndLaborCalculated({
            price: 1, 
            priceQuantity: 1, 
            priceTotal: 11, 
            labor: 2, 
            laborQuantity: 1, 
            laborTotal: 22 
        }),
          b: SharedTakeoffAction.takeoffPriceAndLaborCalculated({
            price: 1, 
            priceQuantity: 1, 
            priceTotal: 11, 
            labor: 2, 
            laborQuantity: 1, 
            laborTotal: 22 
          }),
        }));
      });

      expect(assemblyTakeoffService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledTimes(2);
      expect(assemblyTakeoffService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledWith(10.56,5,<any>[{itemId: 5678}]);
    });

    it(`should  call assemblyTakeoffService and dispatch SharedTakeoffActions.takeoffPriceAndLaborCalculated on success when an assembly item's count is updated`, () => {
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor').and.callThrough();
      const assemblyTakeoffFacade = TestBed.inject(AssemblyTakeoffFacade);
      assemblyTakeoffFacade.assemblyItems$ = of(<any>[{ itemId: 5678 }]);
      assemblyTakeoffFacade.assemblyCount$ = of(5);
      assemblyTakeoffFacade.assemblyLength$ = of(10.56);
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      const scheduler = getTestScheduler();
      scheduler.run(() => {
        const actions = 'a 200ms a b';
        const expected = '100ms a - 200ms b';

        actions$ = hot(actions, {
          a: AssemblyTakeoffAction.assemblyItemHowManyChanged({ itemId: '1234', count: 5 }),
          b: AssemblyTakeoffAction.assemblyItemHowManyChanged({ itemId: '1234', count: 3 }),
        });

        expect(effect.calculateAssemblyPriceLabor$).toBeObservable(
          cold(expected, {
            a: SharedTakeoffAction.takeoffPriceAndLaborCalculated({
              price: 1,
              priceQuantity: 1,
              priceTotal: 11,
              labor: 2,
              laborQuantity: 1,
              laborTotal: 22,
            }),
            b: SharedTakeoffAction.takeoffPriceAndLaborCalculated({
              price: 1,
              priceQuantity: 1,
              priceTotal: 11,
              labor: 2,
              laborQuantity: 1,
              laborTotal: 22,
            }),
          })
        );
      });

      expect(assemblyTakeoffService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledTimes(2);
      expect(assemblyTakeoffService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledWith(10.56, 5, <any>[
        { itemId: 5678 },
      ]);
    });

    it(`should  call assemblyTakeoffService and dispatch SharedTakeoffActions.takeoffPriceAndLaborCalculated on success when an assembly item's frequency is updated`, () => {
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor').and.callThrough();
      const assemblyTakeoffFacade = TestBed.inject(AssemblyTakeoffFacade);
      assemblyTakeoffFacade.assemblyItems$ = of(<any>[{ itemId: 5678 }]);
      assemblyTakeoffFacade.assemblyCount$ = of(5);
      assemblyTakeoffFacade.assemblyLength$ = of(10.56);
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      const scheduler = getTestScheduler();
      scheduler.run(() => {
        const actions = 'a 200ms a b';
        const expected = '100ms a - 200ms b';

        actions$ = hot(actions, {
          a: AssemblyTakeoffAction.assemblyItemHowOftenChanged({ itemId: '1234', frequency: 5 }),
          b: AssemblyTakeoffAction.assemblyItemHowOftenChanged({ itemId: '1234', frequency: 3 }),
        });

        expect(effect.calculateAssemblyPriceLabor$).toBeObservable(
          cold(expected, {
            a: SharedTakeoffAction.takeoffPriceAndLaborCalculated({
              price: 1,
              priceQuantity: 1,
              priceTotal: 11,
              labor: 2,
              laborQuantity: 1,
              laborTotal: 22,
            }),
            b: SharedTakeoffAction.takeoffPriceAndLaborCalculated({
              price: 1,
              priceQuantity: 1,
              priceTotal: 11,
              labor: 2,
              laborQuantity: 1,
              laborTotal: 22,
            }),
          })
        );
      });

      expect(assemblyTakeoffService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledTimes(2);
      expect(assemblyTakeoffService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledWith(10.56, 5, <any>[
        { itemId: 5678 },
      ]);
    });

    it(`should  call assemblyTakeoffService and dispatch SharedTakeoffActions.takeoffPriceAndLaborCalculated on success when an assembly item's measureType is updated`, () => {
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor').and.callThrough();
      const assemblyTakeoffFacade = TestBed.inject(AssemblyTakeoffFacade);
      assemblyTakeoffFacade.assemblyItems$ = of(<any>[{ itemId: 5678 }]);
      assemblyTakeoffFacade.assemblyCount$ = of(5);
      assemblyTakeoffFacade.assemblyLength$ = of(10.56);
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      const scheduler = getTestScheduler();
      scheduler.run(() => {
        const actions = 'a 200ms a b';
        const expected = '100ms a - 200ms b';

        actions$ = hot(actions, {
          a: AssemblyTakeoffAction.assemblyItemMeasureTypeChanged({ itemId: '1234', measureType: ItemMeasureType.Count }),
          b: AssemblyTakeoffAction.assemblyItemMeasureTypeChanged({ itemId: '1234', measureType: ItemMeasureType.Length }),
        });

        expect(effect.calculateAssemblyPriceLabor$).toBeObservable(
          cold(expected, {
            a: SharedTakeoffAction.takeoffPriceAndLaborCalculated({
              price: 1,
              priceQuantity: 1,
              priceTotal: 11,
              labor: 2,
              laborQuantity: 1,
              laborTotal: 22,
            }),
            b: SharedTakeoffAction.takeoffPriceAndLaborCalculated({
              price: 1,
              priceQuantity: 1,
              priceTotal: 11,
              labor: 2,
              laborQuantity: 1,
              laborTotal: 22,
            }),
          })
        );
      });

      expect(assemblyTakeoffService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledTimes(2);
      expect(assemblyTakeoffService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledWith(10.56, 5, <any>[
        { itemId: 5678 },
      ]);
    });
  });

  // describe('assemblyItemMeasureTypeChanged$', () => {
  //   it('should dispatch SharedTakeoffActions.takeoffLengthCleared when assembly measureType is updated to count', () => {
  //     const assemblyTakeoffFacade = TestBed.inject(AssemblyTakeoffFacade);
  //     assemblyTakeoffFacade.assemblyType$ = of(<any>["C"]);
  //     const contentDetails = {
  //       assemblyType: AssemblyType.Count,
  //     };
  //     actions$ = of(AssemblyTakeoffAction.assemblyItemMeasureTypeChanged);
  //     const effect = TestBed.inject(AssemblyTakeoffEffects);

  //     const emits = [];
  //     effect.assemblyItemMeasureTypeChanged$.subscribe((action) => emits.push(action));

  //     expect(emits[0]).toEqual(SharedTakeoffAction.takeoffLengthCleared());
  //   });

  //   it('should dispatch SharedTakeoffActions.takeoffCountCleared when assembly measureType is updated to length', () => {
  //     const contentDetails = {
  //       assemblyType: AssemblyType.Length,
  //     };
  //     actions$ = of(AssemblyTakeoffAction.assemblyItemMeasureTypeChanged);
  //     const effect = TestBed.inject(AssemblyTakeoffEffects);

  //     const emits = [];
  //     effect.assemblyItemMeasureTypeChanged$.subscribe((action) => emits.push(action));

  //     expect(emits[0]).toEqual(SharedTakeoffAction.takeoffCountCleared());
  //   });

  //   it('should not dispatch takeoffLengthCleared nor takeoffCountCleared when assembly type does not change', () => {
  //     const contentDetails = {
  //       assemblyType: AssemblyType.LengthAndCount,
  //     };
  //     actions$ = of(AssemblyTakeoffAction.assemblyItemMeasureTypeChanged);
  //     const effect = TestBed.inject(AssemblyTakeoffEffects);

  //     const emits = [];
  //     effect.assemblyItemMeasureTypeChanged$.subscribe((action) => emits.push(action));

  //     expect(emits[0]).toEqual(SharedTakeoffAction.takeoffCountCleared());
  //   });

  //   it('should dispatch SharedTakeoffActions.takeoffLengthCleared when an assembly item is deleted measureType is count', () => {
  //     const contentDetails = {
  //       assemblyType: AssemblyType.Count,
  //     };
  //     actions$ = of(AssemblyTakeoffAction.assemblyItemDeleted);
  //     const effect = TestBed.inject(AssemblyTakeoffEffects);

  //     const emits = [];
  //     effect.assemblyItemMeasureTypeChanged$.subscribe((action) => emits.push(action));

  //     expect(emits[0]).toEqual(SharedTakeoffAction.takeoffLengthCleared());
  //   });

  //   it('should dispatch SharedTakeoffActions.takeoffCountCleared when an assembly item is deleted measureType is length', () => {
  //     const contentDetails = {
  //       assemblyType: AssemblyType.Length,
  //     };
  //     actions$ = of(AssemblyTakeoffAction.assemblyItemDeleted);
  //     const effect = TestBed.inject(AssemblyTakeoffEffects);

  //     const emits = [];
  //     effect.assemblyItemMeasureTypeChanged$.subscribe((action) => emits.push(action));

  //     expect(emits[0]).toEqual(SharedTakeoffAction.takeoffCountCleared());
  //   });

  //   it('should not dispatch takeoffLengthCleared nor takeoffCountCleared when assembly type does not change', () => {
  //     const sharedTakeoffSpy = spyOn(SharedTakeoffAction, 'takeoffLengthCleared');
      
  //     const contentDetails = {
  //       assemblyType: AssemblyType.LengthAndCount,
  //     };
  //     actions$ = of(AssemblyTakeoffAction.assemblyItemDeleted);
  //     const effect = TestBed.inject(AssemblyTakeoffEffects);

  //     const emits = [];
  //     effect.assemblyItemMeasureTypeChanged$.subscribe((action) => emits.push(action));

  //     expect(sharedTakeoffSpy).not.toHaveBeenCalled();
  //   });
  // });
});
