import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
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
import { AssemblyTakeoffAction } from '../..';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';

describe('AssemblyTakeoffEffects', () => {
  let actions$: Subject<Action>;
  let assemblyTakeoffService: AssemblyTakeoffService;

  beforeEach(() => {
    actions$ = new Subject();

    let mockStateService = {
      assembliesContentProviders$: [],
      libraryContentProviders$: [],
    };

    const toastServiceStub: ToastService = <any>{
      success(): any {},
      error(message: string) {},
    };

    assemblyTakeoffService = MockService(AssemblyTakeoffService, {
      calculateLengthCountAssemblyPriceLabor: () => of({} as AssemblyPriceLabor),
      getAssemblyContents: (estimateId, assemblyLineItemId) => {
        return of([{}] as EstimateLineItem[]);
      },

    });

    let initialState = {} as any;

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        AssemblyTakeoffEffects,
        { provide: AssemblyTakeoffDataAccessStateServiceInterface, useFactory: () => mockStateService },
        { provide: AssemblyTakeoffService, useFactory: () => assemblyTakeoffService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ToastService, useFactory: () => toastServiceStub },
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
    it('should map assembly loaded action into core details loaded action without length or count', () => {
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
          length: undefined,
          count: undefined,
          isLinked: false,
      })
      );
    });

    it('should map assembly loaded action into core details loaded action with length or count', () => {
      const assembly = {...mockAssembly()};
      assembly.length = 5;
      assembly.count = 2;
      assembly.annotationGroupId = "fake_id";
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
          length: 5,
          count: 2,
          isLinked: true,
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

  describe('editLineItem$', () => {
    it('should dispatch the takeoff orchestrator editLineItem action', () => {
      const storeMock = TestBed.inject(Store) as MockStore;
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, { 
        assemblyType: AssemblyType.LengthAndCount,
        annotationGroupId: '123',
        estimateLineItemId: '567',
        assemblyItems: [
          { 
            itemId: '1234'
          }
        ] 
      } as any);
      storeMock.overrideSelector(CoreTakeoffQuery.getTakeoff, {
        count: 15,
        length: 25
      } as any);
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.editLineItem$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.takeoffEdited);

      // Assert
      expect(emits[0]).toEqual(jasmine.objectContaining(TakeoffOrchestratorAction.editLineItem({
        estimateLineItem: {
          assemblyCount: 15,
          assemblyLength: 25,
          assemblyType: AssemblyType.LengthAndCount,
          catalog: Catalog.EstimateAssembly,
          children: [
            jasmine.objectContaining({itemId: '1234'})
          ],
          isAssembly: true,
          annotationGroupId: '123',
          id: '567'
        }
      } as any)));
    });

    it('should dispatch the takeoff orchestrator editLineItem action and set assembly count and length to undefined if not set', () => {
      const storeMock = TestBed.inject(Store) as MockStore;
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, { 
        assemblyType: AssemblyType.LengthAndCount,
        annotationGroupId: '123',
        estimateLineItemId: '567',
        assemblyItems: [
          { 
            itemId: '1234'
          }
        ] 
      } as any);
      storeMock.overrideSelector(CoreTakeoffQuery.getTakeoff, {
        count: null,
        length: null
      } as any);
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.editLineItem$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.takeoffEdited);

      // Assert
      expect(emits[0]).toEqual(jasmine.objectContaining(TakeoffOrchestratorAction.editLineItem({
        estimateLineItem: {
          assemblyCount: undefined,
          assemblyLength: undefined,
          assemblyType: AssemblyType.LengthAndCount,
          catalog: Catalog.EstimateAssembly,
          children: [
            jasmine.objectContaining({itemId: '1234'})
          ],
          isAssembly: true,
          annotationGroupId: '123',
          id: '567'
        }
      } as any)));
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
        annotationGroupId: undefined,
        items: [{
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
          totalQuantity: undefined, 
          unitPrice: undefined 
        }],
        measureType: undefined,
        length: undefined,
        count: undefined,
        annotationGroupId: undefined,
        estimateLineItemId: '123',
      } } as any)));
    }));

    it('should return an error when getAssemblyContents fails', fakeAsync(() => {
      spyOn(assemblyTakeoffService, 'getAssemblyContents').and.returnValue(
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

  describe('editAssembly$', () => {
    it('should call editAssembly() service method and dispatch editAssemblySuccess() action when service result is valid', () => {
      const assembly: EstimateLineItem = <EstimateLineItem>{ id: '100', isAssembly: true, children: [] };
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      const serviceSpy = spyOn(assemblyTakeoffService, 'editAssembly').and.returnValue(of(assembly));

      const toastServiceStub = TestBed.inject(ToastService);
      const editToastSpy = spyOn(toastServiceStub, 'success');
      
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      const emits = [];
      effect.editAssembly$.subscribe((action) => emits.push(action));   
      actions$.next(EstimateTakeoffActions.editAssembly({ assembly }));

      expect(emits[0]).toEqual(EstimateTakeoffActions.editAssemblySuccess({ assembly }));
      expect(serviceSpy).toHaveBeenCalledWith(assembly);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(editToastSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.editAssembly()', () => {
      const estimateLineItem: EstimateLineItem = <any>{ id: '12313', isAssembly: true };
     
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      const errorMessage = { message: '500 Server error', status: 500 };
      const serviceSpy = spyOn(assemblyTakeoffService, 'editAssembly').and.returnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const editToastSpy = spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(AssemblyTakeoffEffects);

      effect.editAssembly$.subscribe((result) => {
        expect(editToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      });
      actions$.next(EstimateTakeoffActions.editAssembly({ assembly: estimateLineItem }));
      expect(serviceSpy).toHaveBeenCalledWith(estimateLineItem);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.editAssembly()', () => {
      const estimateLineItem: EstimateLineItem = <any>{ id: '12313', isAssembly: true };
      
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      const errorMessage = { message: 'Server error', status: 409 };
      const serviceSpy = spyOn(assemblyTakeoffService, 'editAssembly').and.returnValue(throwError(errorMessage));

      const effect = TestBed.inject(AssemblyTakeoffEffects);

      effect.editAssembly$.subscribe((result) => {
        expect(result).toEqual(EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }));
      });
      actions$.next(EstimateTakeoffActions.editAssembly({ assembly: estimateLineItem }));

      expect(serviceSpy).toHaveBeenCalledWith(estimateLineItem);
    });
  });
});
