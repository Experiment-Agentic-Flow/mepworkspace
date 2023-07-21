import { TestBed } from '@angular/core/testing';
import { AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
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
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';

describe('AssemblyTakeoffEffects', () => {
  let actions$: Observable<Action>;
  let assemblyTakeoffFacade: AssemblyTakeoffFacade;
  let assemblyTakeoffService: AssemblyTakeoffService;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    let mockStateService = {
      assembliesContentProviders$: [],
      libraryContentProviders$: []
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
      imports: [TranslocoTestingModule],
      providers: [
        AssemblyTakeoffEffects,
        { provide: AssemblyTakeoffDataAccessStateServiceInterface, useFactory: () => mockStateService },
        { provide: AssemblyTakeoffFacade, useFactory: () => assemblyTakeoffFacade },
        { provide: AssemblyTakeoffService, useFactory: () => assemblyTakeoffService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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
      mockStateService.assembliesContentProviders$ = of(<any>[expectedProvider]);

      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
      actions$ = of(AssemblyTakeoffAction.contentSelected(selectedContent));
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      // Act
      effect.loadContent$.subscribe();

      // Assert
      expect(expectedProvider.getContentDetails).toHaveBeenCalledWith('item-id-1');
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
      mockStateService.assembliesContentProviders$ = of(<any>[expectedProvider]);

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
        getContentDetails: () => {return of(null)},
          
      };
      
      spyOn(expectedProvider,"getContentDetails").and.returnValue(throwError(mockError));

      const mockStateService = TestBed.inject(AssemblyTakeoffDataAccessStateServiceInterface);
      mockStateService.assembliesContentProviders$ = of(<any>[expectedProvider]);

      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id' };
      actions$ = of(AssemblyTakeoffAction.contentSelected(selectedContent));    

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      // Act
      const emits = [];
      effect.loadContent$.subscribe((action) => emits.push(action));

      // Assert     
      expect(emits[0]).toEqual(SharedTakeoffAction.takeoffContentLoadingFailure({ error : mockError as any }));
    })
  });

  describe('loadAssemblyItemDetails$', () => {
    it('should load additional content details from the correct provider and emit an assemblyItemDetailsLoaded action when a library item has been added', () => {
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
        getContentDetails: jasmine.createSpy('getContentDetails').and.returnValue(of(contentDetails)),
      };
      const mockStateService = TestBed.inject(AssemblyTakeoffDataAccessStateServiceInterface);
      mockStateService.libraryContentProviders$ = of(<any>[expectedProvider]);

      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
      actions$ = of(AssemblyTakeoffAction.assemblyLibraryItemAdded(selectedContent));
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      const emits = [];
      effect.loadAssemblyItemDetails$.subscribe((action) => emits.push(action));

      // Assert
      expect(emits[0]).toEqual(AssemblyTakeoffAction.assemblyItemDetailsLoaded({ item: contentDetails as any }));
    });

    it('should load additional content details from the correct provider and emit an assemblyItemDetailsLoaded action when a favorite item has been added', () => {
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
        getContentDetails: jasmine.createSpy('getContentDetails').and.returnValue(of(contentDetails)),
      };
      const mockStateService = TestBed.inject(AssemblyTakeoffDataAccessStateServiceInterface);
      mockStateService.libraryContentProviders$ = of(<any>[expectedProvider]);

      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
      actions$ = of(AssemblyTakeoffAction.assemblyFavoriteItemAdded(selectedContent));
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      const emits = [];
      effect.loadAssemblyItemDetails$.subscribe((action) => emits.push(action));

      // Assert
      expect(emits[0]).toEqual(AssemblyTakeoffAction.assemblyItemDetailsLoaded({ item: contentDetails as any }));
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
      mockStateService.libraryContentProviders$ = of(<any>[expectedProvider]);

      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id' };
      actions$ = of(AssemblyTakeoffAction.assemblyLibraryItemAdded(selectedContent));  
      const effect = TestBed.inject(AssemblyTakeoffEffects);  

      effect.loadAssemblyItemDetails$.subscribe((result) => {
        expect(result).toEqual(SharedTakeoffAction.takeoffContentLoadingFailure({ error: mockError }));
      });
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

  describe('changeAssemblyCatalog$', () => {
    it('should change catalog to Custom when a Library item is added to the assembly', () => {
      actions$ = of(AssemblyTakeoffAction.assemblyLibraryItemAdded({ itemId: "123", catalog: Catalog.Assemblies }));
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      const emits = [];
      effect.changeAssemblyCatalog$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        AssemblyTakeoffAction.assemblyCatalogChanged({
          catalog: Catalog.Custom
        })
      );
    });
    it('should change catalog to Custom when a Favorite item is added to the assembly', () => {
      actions$ = of(AssemblyTakeoffAction.assemblyFavoriteItemAdded({ itemId: "123", catalog: Catalog.Assemblies }));
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      const emits = [];
      effect.changeAssemblyCatalog$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        AssemblyTakeoffAction.assemblyCatalogChanged({
          catalog: Catalog.Custom
        })
      );
    });
    it('should change catalog to Custom when a Custom item is added to the assembly', () => {
      actions$ = of(AssemblyTakeoffAction.assemblyCustomItemAdded({ item: <any>{ itemId:"123"} }));
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      const emits = [];
      effect.changeAssemblyCatalog$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        AssemblyTakeoffAction.assemblyCatalogChanged({
          catalog: Catalog.Custom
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

    it(`should call assemblyTakeoffService 
    and dispatch SharedTakeoffActions.takeoffPriceAndLaborCalculated on success when an assembly item from favorites or library details are loaded`, () => {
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
          a: AssemblyTakeoffAction.assemblyItemDetailsLoaded(<any>{item: {itemId: "1234"}}),
          b: AssemblyTakeoffAction.assemblyItemDetailsLoaded(<any>{item: {itemId: "1234"}}),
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

    it(`should call assemblyTakeoffService 
    and dispatch SharedTakeoffActions.takeoffPriceAndLaborCalculated on success when an assembly item from custom items is added`, () => {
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
          a: AssemblyTakeoffAction.assemblyCustomItemAdded(<any>{item: {itemId: "1234"}}),
          b: AssemblyTakeoffAction.assemblyCustomItemAdded(<any>{item: {itemId: "1234"}}),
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

    it(`should call assemblyTakeoffService 
    and dispatch SharedTakeoffActions.takeoffPriceAndLaborCalculatedFailure on failure`, () => {
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor').and.returnValue(throwError(""));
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
          a: AssemblyTakeoffAction.assemblyCustomItemAdded(<any>{item: {itemId: "1234"}}),
          b: AssemblyTakeoffAction.assemblyCustomItemAdded(<any>{item: {itemId: "1234"}}),
        });

        expect(effect.calculateAssemblyPriceLabor$).toBeObservable(cold(expected, {
          a: SharedTakeoffAction.takeoffPriceAndLaborCalculatedFailure(),
          b: SharedTakeoffAction.takeoffPriceAndLaborCalculatedFailure(),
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
});
