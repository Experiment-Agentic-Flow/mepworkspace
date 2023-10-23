import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { Assembly, AssemblyItem, AssemblyPriceLabor } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { CoreTakeoffAction, CoreTakeoffQuery } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as cloneDeep from 'lodash/cloneDeep';
import { MockService } from 'ng-mocks';
import { Subject, of, throwError } from 'rxjs';
import { AssemblyTakeoffDataAccessStateServiceInterface } from '../application-services/state.service';
import { AssemblyTakeoffService } from '../services/assembly-takeoff.service';
import * as AssemblyItemsAction from './assembly-items/assembly-items.actions';
import { AssemblyTakeoffEffects } from './assembly-takeoff.effects';
import {
  ASSEMBLY_TAKEOFF_FEATURE_KEY,
  AssemblyTakeoffState
} from './assembly-takeoff.reducer';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';
import * as AssemblyAction from './assembly/assembly.actions';
import * as SharedAssemblyTakeoffAction from './shared/assembly-takeoff.actions';
import { EstimateLineItemService, EstimateTakeoffConfig } from '@hcworkspace/takeoff/estimate/data-access';
import { AssemblyTakeoffAction } from '../..';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import * as TakeoffMeasureAction from '../../../../../core/data-access/src/lib/+state/takeoff-measure/takeoff-measure.actions';
import { CORE_TAKEOFF_FEATURE_KEY, CoreTakeoffState } from 'libs/hcui/takeoff/core/data-access/src/lib/+state/core-takeoff.reducer';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';

describe('AssemblyTakeoffEffects', () => {
  let actions$: Subject<Action>;
  let assemblyTakeoffService: AssemblyTakeoffService;
  let mockEstimateLineItemService;

  beforeEach(() => {
    actions$ = new Subject();

    let mockStateService = {
      assembliesContentProviders$: [],
      libraryContentProviders$: [],
    };

    assemblyTakeoffService = MockService(AssemblyTakeoffService, {
      calculateLengthCountAssemblyPriceLabor: () => of({} as AssemblyPriceLabor),
    });

    let initialState = {} as any;

    mockEstimateLineItemService = MockService(EstimateLineItemService, {
      getAssemblyContents: (estimateId, assemblyLineItemId) => {
        return of([{}] as EstimateLineItem[]);
      },
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        AssemblyTakeoffEffects,
        { provide: AssemblyTakeoffDataAccessStateServiceInterface, useFactory: () => mockStateService },
        { provide: AssemblyTakeoffService, useFactory: () => assemblyTakeoffService },
        { provide: EstimateLineItemService, useFactory: () => mockEstimateLineItemService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        provideMockActions(() => actions$.asObservable()),
        provideMockStore({ initialState: { [ASSEMBLY_TAKEOFF_FEATURE_KEY]: cloneDeep(initialState) } }),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  const mockAssembly = () => {
    const assembly: Assembly = {
      id: undefined,
      assemblyType: AssemblyType.Length,
      catalog: 'test-catalog',
      itemId: 'item-id',
      description: 'assembly',
      measureType: ItemMeasureType.Count,
      items: [mockAssemblyItem()],
    };

    return assembly;
  };

  const mockAssemblyItem = () => {
    const assemblyItem: AssemblyItem = {
      estimateLineItemId: 'id',
      assemblyItemId: 'id1',
      frequency: 1,
      catalogNumber: 'cat-no',
      itemType: 'item-type',
      laborHours: 1,
      laborQuantity: 1,
      manufacturer: 'manufacturer',
      material: 'material',
      measureType: ItemMeasureType.Count,
      quantity: 0,
      size: 'size',
      priceQuantity: 1,
      unitPrice: 0,
      totalQuantity: 0,
      itemDescription: 'assembly-item',
      itemId: 'assembly-item-1',
      catalog: 'catalog',
    };

    return assemblyItem;
  };

  it('should create', () => {
    const subject = TestBed.inject(AssemblyTakeoffEffects);
    expect(subject).toBeTruthy();
  });

  describe('takeoffLoading$', () => {
    [AssemblyAction.assemblySelected, SharedAssemblyTakeoffAction.takeoffAssembly].forEach((testCaseAction) => {
      it('should dispatch a contentLoading action when content has been selected for takeoff', () => {
        const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        const emits = [];
        effect.takeoffLoading$.subscribe((action) => emits.push(action));

        // Act
        actions$.next(testCaseAction(selectedContent));

        expect(emits[0]).toEqual(CoreTakeoffAction.contentLoading(selectedContent));
      });
    });
  });

  describe('loadAssembly$', () => {
    [AssemblyAction.assemblySelected, SharedAssemblyTakeoffAction.takeoffAssembly].forEach((testCaseAction) => {
      it('should load additional content details from the correct provider when an assembly has been selected for takeoff', () => {
        const expectedProvider = {
          providerKey: 'test-catalog',
          getContentDetails: jasmine.createSpy('getContentDetails').and.returnValue(of({})),
        };
        const mockStateService = TestBed.inject(AssemblyTakeoffDataAccessStateServiceInterface);
        mockStateService.assembliesContentProviders$ = of(<any>[expectedProvider]);
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        effect.loadAssembly$.subscribe();

        // Act
        const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };        
        actions$.next(testCaseAction(selectedContent));

        // Assert
        expect(expectedProvider.getContentDetails).toHaveBeenCalledWith('item-id-1');
      });

      it('should dispatch an assembly loaded action containing the assembly', () => {
        const assembly = mockAssembly();
        const expectedProvider = {
          providerKey: 'test-catalog',
          getContentDetails: () => of({}),
        };

        const mockStateService = TestBed.inject(AssemblyTakeoffDataAccessStateServiceInterface);
        const mockMapper = TestBed.inject(AssemblyMapperService);
        spyOn(mockMapper, 'mapContentItemToAssembly').and.returnValue(assembly);
        mockStateService.assembliesContentProviders$ = of(<any>[expectedProvider]);
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        const emits: any[] = [];
        effect.loadAssembly$.subscribe((action) => emits.push(action));

        // Act
        const selectedContent = { catalog: 'test-catalog', itemId: 'item-id' };
        actions$.next(testCaseAction(selectedContent));
        
        // Assert
        expect(emits[0]).toEqual(AssemblyAction.assemblyLoaded({ assembly: assembly }));
      });

      it('should dispatch a takeoff content loading failure action when failing to load content', () => {
        const mockError = {
          status: 0,
          message: 'A error happened',
        };
        const expectedProvider = {
          providerKey: 'test-catalog',
          getContentDetails: () => {
            return of(null);
          },
        };

        spyOn(expectedProvider, 'getContentDetails').and.returnValue(throwError(mockError));

        const mockStateService = TestBed.inject(AssemblyTakeoffDataAccessStateServiceInterface);
        mockStateService.assembliesContentProviders$ = of(<any>[expectedProvider]);
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        const emits = [];
        effect.loadAssembly$.subscribe((action) => emits.push(action));
        
        // Act
        const selectedContent = { catalog: 'test-catalog', itemId: 'item-id' };
        actions$.next(testCaseAction(selectedContent));

        // Assert
        expect(emits[0]).toEqual(CoreTakeoffAction.contentLoadingFailure({ error: mockError as any }));
      });
    });
  });

  describe('loadAssemblyItem$', () => {
    const testCases = [
      { action: AssemblyItemsAction.assemblyLibraryItemAdded({ catalog: 'test-catalog', itemId: 'item-id-1' }) },
      { action: AssemblyItemsAction.assemblyFavoriteItemAdded({ catalog: 'test-catalog', itemId: 'item-id-1' }) }
    ]
    testCases.forEach(testCase => {
      it('should load additional content details from the correct provider and emit an assemblyItemDetailsLoaded action when a library item has been added', () => {
        const assemblyItem = mockAssemblyItem();
        const expectedProvider = {
          providerKey: 'test-catalog',
          getContentDetails: jasmine.createSpy('getContentDetails').and.returnValue(of({})),
        };
        const mockStateService = TestBed.inject(AssemblyTakeoffDataAccessStateServiceInterface);
        mockStateService.libraryContentProviders$ = of(<any>[expectedProvider]);
        const mockMapper = TestBed.inject(AssemblyMapperService);
        spyOn(mockMapper, 'mapContentItemToAssemblyItem').and.returnValue(assemblyItem);
  
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        const emits = <any>[];
        effect.loadAssemblyItem$.subscribe((action) => emits.push(action));
  
        // Act
        actions$.next(testCase.action);
  
        // Assert
        expect(emits[0]).toEqual(AssemblyItemsAction.assemblyItemDetailsLoaded({ item: assemblyItem }));
      });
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
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = <any>[];
      effect.loadAssemblyItem$.subscribe((action) => emits.push(action))

      // Act
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id' };
      actions$.next(AssemblyItemsAction.assemblyLibraryItemAdded(selectedContent));

      // Assert
      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoadingFailure({ error: mockError }));
    });
  });

  describe('coreTakeoffDetails$', () => {
    it('should map assembly loaded action into core details loaded action', () => {
      const assembly = mockAssembly();
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      const emits = [];
      effect.coreTakeoffDetails$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.assemblyLoaded({ assembly }));
      
      // Assert
      expect(emits[0]).toEqual(
        CoreTakeoffAction.detailsLoaded({
          details: {
            catalog: assembly.catalog,
            itemId: assembly.itemId,
            description: assembly.description,
            measureType: assembly.measureType,
          } as any,
        })
      );
    });
  });

  describe('generateLineItem$', () => {
    it('should dispatch the takeoff orchestrator generateLineItem action', () => {
      const storeMock = TestBed.inject(Store) as MockStore;
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, { assemblyItems: [] } as any);
      storeMock.overrideSelector(CoreTakeoffQuery.getTakeoff, {} as any);
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.generateLineItem$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.takeoffCommitted);

      // Assert
      expect(emits[0]).toEqual(jasmine.objectContaining(TakeoffOrchestratorAction.generateLineItem({} as any)));
    });
  });

  describe('loadAssemblyForEdit$', () => {
    it('should dispatch AssemblyAction.assemblyLoaded action', fakeAsync(() => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.loadAssemblyForEdit$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyTakeoffAction.assemblySelectedForEdit({ assembly: { estimateId: "abc", id: "123" } as any }));
      tick(100);

      // Assert
      expect(emits[0]).toEqual(jasmine.objectContaining(AssemblyAction.assemblyLoaded({ assembly: {
        id: "123",
        assemblyType: undefined,
        catalog: undefined,
        description: undefined,
        itemId: undefined,
        items: [{
          estimateLineItemId: undefined,
          assemblyItemId: emits[0].assembly.items[0].assemblyItemId,
          catalog: undefined, 
          catalogNumber: undefined, 
          frequency: undefined, 
          frequencyManuallyChanged: false, 
          itemDescription: undefined, 
          itemId: undefined, 
          itemType: undefined, 
          laborHours: undefined, 
          laborQuantity: undefined, 
          manufacturer: undefined, 
          material: undefined, 
          measureType: undefined, 
          priceQuantity: undefined, 
          quantity: undefined, 
          quantityManuallyChanged: false, 
          size: undefined, 
          totalQuantity: 0, 
          unitPrice: undefined 
        }],
        measureType: undefined
      } } as any)));
    }));

    it('should return an error when getAssemblyContents fails', fakeAsync(() => {
      spyOn(mockEstimateLineItemService, 'getAssemblyContents').and.returnValue(
        throwError('an error happened')
      );

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.loadAssemblyForEdit$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyTakeoffAction.assemblySelectedForEdit({ assembly: { estimateId: "throw", id: "123" } as any }));
      tick(100);

      // Assert
      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoadingFailure({ error: "an error happened" }));
    }));
  });
  
  describe('assemblyLoadingForEdit$', () => {
    it('should dispatch CoreTakeoffAction.contentLoadingForEdit action', fakeAsync(() => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.assemblyLoadingForEdit$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyTakeoffAction.assemblySelectedForEdit({ assembly: { estimateId: "abc", id: "123" } as any }));
      tick(100);

      // Assert
      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoadingForEdit());
    }));
  });
  
  describe('setAssemblyCount$', () => {
    it('should dispatch TakeoffMeasureAction.countUpdated action', fakeAsync(() => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.setAssemblyCount$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyTakeoffAction.assemblySelectedForEdit({ assembly: { estimateId: "abc", id: "123" } as any }));
      tick(100);

      // Assert
      expect(emits[0]).toEqual(TakeoffMeasureAction.countUpdated({ count: undefined }));
    }));
  });
  
  describe('setAssemblyLength$', () => {
    it('should dispatch TakeoffMeasureAction.lengthUpdated action', fakeAsync(() => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.setAssemblyLength$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyTakeoffAction.assemblySelectedForEdit({ assembly: { estimateId: "abc", id: "123" } as any }));
      tick(100);

      // Assert
      expect(emits[0]).toEqual(TakeoffMeasureAction.lengthUpdated({ length: undefined }));
    }));
  });
  
  describe('handleAssemblyCountChanged$', () => {

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          provideMockStore({
            selectors: [
              // {
              //   selector: CoreTakeoffQuery.getCoreTakeoffState,
              //   value: {
              //     measure: {
              //       count: 5,
              //       length: 10.56
              //     }
              //   }
              // },
              {
                selector: CoreTakeoffQuery.getTakeoff,
                value: {
                  count: 5,
                  length: 10.56
                }
              }
            ]
          })
        ]
      });
    });
  
    it('should dispatch AssemblyAction.assemblyCountChanged action', fakeAsync(() => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.handleAssemblyCountChanged$.subscribe((action) => emits.push(action));

      // overrideSelector DOESN'T WORK
      // const takeoff = {
      //   measure: {
      //     count: 5,
      //     length: 10.56
      //   }
      // } as CoreTakeoffState;
      // const storeMock = TestBed.inject(Store) as MockStore;
      // storeMock.overrideSelector(CoreTakeoffQuery.getCoreTakeoffState, takeoff);
      // storeMock.refreshState();

      // NONE OF THIS WORKS
      //const storeMock = TestBed.inject(MockStore);
      //storeMock.setState( {measure: { count: 5, length: 10.56 }} as any);
      //storeMock.setState({CORE_TAKEOFF_FEATURE_KEY: {measure: { count: 5, length: 10.56 }}} as any);

      //storeMock.overrideSelector(CoreTakeoffQuery.getTakeoff, {count: 5, length: 10.56} as any);
      //storeMock.refreshState();

      //spyOn(CoreTakeoffQuery, "getTakeoff").and.returnValue({ count: 5, length: 10.56 } as any);

      // Prep
      // actions$.next(TakeoffMeasureAction.countUpdated({ count: 5} as any }));
      // tick(100);

      // Act
      actions$.next(AssemblyAction.assemblyLoaded({ assembly: { estimateId: "abc", id: "123" } as any }));
      tick(100);

      // Assert
      expect(emits[0]).toEqual(AssemblyAction.assemblyCountChanged({ count: 5 }));
    }));
  
    it('should dispatch AssemblyAction.assemblyLengthChanged action', fakeAsync(() => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.handleAssemblyLengthChanged$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.assemblyLoaded({ assembly: { estimateId: "abc", id: "123" } as any }));
      tick(100);

      // Assert
      expect(emits[0]).toEqual(AssemblyAction.assemblyLengthChanged({ length: 10.56 }));
    }));
  });

  describe('calculateAssemblyPriceLabor$', () => {
    const testCases = [
      { action: AssemblyItemsAction.assemblyItemHowOftenChanged({ assemblyItemId: 'id1', frequency: 5 }) },
      { action: AssemblyItemsAction.assemblyItemHowManyChanged({ assemblyItemId: 'id1', count: 5 }) },
      {
        action: AssemblyItemsAction.assemblyItemMeasureTypeChanged({
          assemblyItemId: 'id1',
          measureType: ItemMeasureType.Count,
        }),
      },
      { action: AssemblyItemsAction.assemblyItemDeleted({ assemblyItemId: 'id1' }) },
      { action: AssemblyAction.assemblyLengthChanged({ length: 1 }) },
      { action: AssemblyItemsAction.assemblyItemHowOftenChanged({ assemblyItemId: 'id1', frequency: 1 })},
      { action: AssemblyItemsAction.assemblyItemDetailsLoaded({ item: null}) },
      { action: AssemblyItemsAction.assemblyCustomItemAdded({ item: null}) },
      { action: AssemblyItemsAction.assemblyFavoriteItemAdded({ catalog: 'catalog', itemId: '1' }) },
      { action: AssemblyItemsAction.assemblyLibraryItemAdded({ catalog: 'catalog', itemId: '1' }) },
      
    ];
    testCases.forEach((testCase) => {
      it('should calculate the assembly price and labor using the latest values in state', fakeAsync(() => {
        const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
        spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor').and.returnValue(
          of({} as AssemblyPriceLabor)
        );

        const assemblyState = {
          assemblyItems: <any>[{ itemId: '123' } as Partial<AssemblyItem>],
          assemblyCount: 5,
          assemblyLength: 10.56,
        } as AssemblyTakeoffState;
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, assemblyState);
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        effect.calculateAssemblyPriceLabor$.subscribe();

        // Act
        actions$.next(testCase.action);
        tick(100);

        // Assert
        expect(assemblyTakeoffService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledWith(10.56, 5, <any>[
          { itemId: '123' } as Partial<AssemblyItem>,
        ]);
      }));

      it('should dispatch a success action with the new calculated price and labor details', fakeAsync(() => {
        const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
        spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor').and.returnValue(
          of(<AssemblyPriceLabor>{
            unitPrice: 1,
            totalPrice: 11,
            unitLabor: 2,
            totalLabor: 22,
          })
        );

        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, {} as any);
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        const emits = [];
        effect.calculateAssemblyPriceLabor$.subscribe((action) => emits.push(action));

        // Act
        actions$.next(testCase.action);
        tick(100);

        // Assert
        expect(emits[0]).toEqual(
          CoreTakeoffAction.priceAndLaborCalculated({
            price: 1,
            priceQuantity: 1,
            priceTotal: 11,
            labor: 2,
            laborQuantity: 1,
            laborTotal: 22,
          })
        );
      }));

      it('should dispatch a failure action when an error occurs while calculating price and labor details', fakeAsync(() => {
        const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
        spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor').and.returnValue(
          throwError('calc error')
        );
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        const emits = [];
        effect.calculateAssemblyPriceLabor$.subscribe((action) => emits.push(action));

        // Act
        actions$.next(testCase.action);
        tick(100);

        // Assert
        expect(emits[0]).toEqual(CoreTakeoffAction.priceAndLaborCalculatedFailure());
      }));
    });

    it('should throttle when multiple actions are received in quick succession to limit price labor calculation updates', fakeAsync(() => {
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor').and.returnValue(
        of({} as AssemblyPriceLabor)
      );

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.calculateAssemblyPriceLabor$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyItemsAction.assemblyItemDeleted({ assemblyItemId: 'id1' }));
      tick(50);
      actions$.next(AssemblyItemsAction.assemblyItemDeleted({ assemblyItemId: 'id2' }));
      tick(50);
      actions$.next(AssemblyItemsAction.assemblyItemDeleted({ assemblyItemId: 'id3' }));
      tick(100);

      // Assert
      expect(emits.length).toEqual(1);
    }));
  });
});
