import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AssemblyCategory, AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  Assembly,
  AssemblyItem,
  AssemblyPriceLabor,
  AssemblyView,
  SpecializedItemContentType,
  SpecializedStageItem,
} from '@hcworkspace/hcui/takeoff/assemblies/model';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { CoreTakeoffAction, CoreTakeoffQuery } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cloneDeep } from 'lodash';
import { MockService } from 'ng-mocks';
import { Subject, of, throwError } from 'rxjs';
import * as AssemblyTakeoffAction from '../../lib/+state/shared/assembly-takeoff.actions';
import { AssembliesContentProviderFactory } from '../services/assemblies-content-provider-factory';
import { AssemblyTakeoffService } from '../services/assembly-takeoff.service';
import * as AssemblyItemsAction from './assembly-items/assembly-items.actions';
import { AssemblyTakeoffEffects } from './assembly-takeoff.effects';
import { ASSEMBLY_TAKEOFF_FEATURE_KEY, AssemblyTakeoffState, initialState } from './assembly-takeoff.reducer';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';
import * as AssemblyAction from './assembly/assembly.actions';
import * as SharedAssemblyTakeoffAction from './shared/assembly-takeoff.actions';
import { WbsUpdateGeneratorService } from '@hcworkspace/hcui/takeoff/shared/util';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { WbsUpdateAction } from '@hcworkspace/hcui/wbs/model';
import { signal } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { ActiveTakeoff, TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { SpecializedStageService } from '../services/specialized-stage.service';
import {
  TrimbleLibraryContentProvider,
  TrimbleLibrarySeededWorkbenchAssembliesContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TakeoffOrchestratorApi } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { AssemblyFacade } from './assembly/assembly.facade';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
describe('AssemblyTakeoffEffects', () => {
  let actions$: Subject<Action>;
  let assemblyTakeoffService: AssemblyTakeoffService;
  let mockWbsUpdateGenerator: WbsUpdateGeneratorService;
  let mockHcuiWbsApi: HcuiWbsApi;
  let mockEstimatesApi: EstimatesApi;
  let mockSpecializedStageService: SpecializedStageService;
  let mockTrimbleLibraryContentProvider: TrimbleLibraryContentProvider;
  let mockSeededWorkbenchAssembliesProvider: TrimbleLibrarySeededWorkbenchAssembliesContentProvider;
  let mockSharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let mockTakeoffOrchestratorApi: TakeoffOrchestratorApi;
  let mockAssemblyFacade: AssemblyFacade;
  let mockCoreTakeoffApi: CoreTakeoffApi;
  let storeMock: MockStore;
  beforeEach(() => {
    actions$ = new Subject();

    let mockAssembliesContentProviderFactory = {
      assembliesContentProviders$: [],
      libraryContentProviders$: [],
    };

    let mockToastService = MockService(MepToastService);

    mockWbsUpdateGenerator = MockService(WbsUpdateGeneratorService);
    mockHcuiWbsApi = MockService(HcuiWbsApi, {
      selectedTags: signal([]),
    });
    mockEstimatesApi = MockService(EstimatesApi, {
      selectedEstimateId: signal('estimate-123'),
    });
    mockSpecializedStageService = MockService(SpecializedStageService, {
      getListItems: () => of([] as any),
      getSeededAssemblies: () => of({ totalItems: 0, items: [] } as any),
    });
    mockTrimbleLibraryContentProvider = MockService(TrimbleLibraryContentProvider, {
      getContentDetails: () => of({} as any),
    });
    mockSeededWorkbenchAssembliesProvider = MockService(TrimbleLibrarySeededWorkbenchAssembliesContentProvider, {
      getContentDetails: () => of({} as any),
    });

    assemblyTakeoffService = MockService(AssemblyTakeoffService, {
      calculateLengthCountAssemblyPriceLabor: () => of({} as AssemblyPriceLabor),
      getAssembly: (estimateId, lineId) => of({} as AssemblyView),
    });
    mockSharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      drawSearchResults: () => [],
    });
    mockTakeoffOrchestratorApi = MockService(TakeoffOrchestratorApi);
    mockAssemblyFacade = MockService(AssemblyFacade);
    mockCoreTakeoffApi = MockService(CoreTakeoffApi);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        AssemblyTakeoffEffects,
        { provide: MepToastService, useFactory: () => mockToastService },
        { provide: AssembliesContentProviderFactory, useFactory: () => mockAssembliesContentProviderFactory },
        { provide: AssemblyTakeoffService, useFactory: () => assemblyTakeoffService },
        { provide: WbsUpdateGeneratorService, useFactory: () => mockWbsUpdateGenerator },
        { provide: HcuiWbsApi, useFactory: () => mockHcuiWbsApi },
        { provide: EstimatesApi, useFactory: () => mockEstimatesApi },
        { provide: SpecializedStageService, useFactory: () => mockSpecializedStageService },
        { provide: TrimbleLibraryContentProvider, useFactory: () => mockTrimbleLibraryContentProvider },
        {
          provide: TrimbleLibrarySeededWorkbenchAssembliesContentProvider,
          useFactory: () => mockSeededWorkbenchAssembliesProvider,
        },
        { provide: SharedGraphicalTakeoffApi, useFactory: () => mockSharedGraphicalTakeoffApi },
        { provide: TakeoffOrchestratorApi, useFactory: () => mockTakeoffOrchestratorApi },
        { provide: AssemblyFacade, useFactory: () => mockAssemblyFacade },
        { provide: CoreTakeoffApi, useFactory: () => mockCoreTakeoffApi },
        provideMockActions(() => actions$.asObservable()),
        provideMockStore({ initialState: { [ASSEMBLY_TAKEOFF_FEATURE_KEY]: cloneDeep(initialState) } }),
      ],
    });

    storeMock = TestBed.inject(MockStore);
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
    jest.resetAllMocks();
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
      laborValues: {},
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
        const selectedContent = {
          catalog: 'test-catalog',
          itemId: 'item-id-1',
          assemblyName: 'assembly-name',
          assemblyCategory: AssemblyCategory.Assembly,
        };
        const loadingContent = { catalog: 'test-catalog', itemId: 'item-id-1', isTwoStageCommit: false };
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        const emits = [];
        effect.takeoffLoading$.subscribe((action) => emits.push(action));

        // Act
        actions$.next(testCaseAction(selectedContent));

        expect(emits[0]).toEqual(CoreTakeoffAction.contentLoading(loadingContent));
      });
    });

    it('should set isTwoStageCommit to true when assemblyCategory is Specialized', () => {
      const selectedContent = {
        catalog: 'test-catalog',
        itemId: 'item-id-1',
        assemblyName: 'assembly-name',
        assemblyCategory: AssemblyCategory.SpecializedBase,
      };
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.takeoffLoading$.subscribe((action) => emits.push(action));

      actions$.next(AssemblyAction.assemblySelected(selectedContent));

      expect(emits[0]).toEqual(
        CoreTakeoffAction.contentLoading({
          catalog: 'test-catalog',
          itemId: 'item-id-1',
          isTwoStageCommit: true,
        })
      );
    });
  });

  describe('loadAssembly$', () => {
    it('should load specialized details from the selected provider key', () => {
      const expectedProvider = {
        providerKey: 'specialized-provider',
        getContentDetails: jest.fn().mockName('getContentDetails').mockReturnValue(of({})),
      };
      const mockAssembliesContentProviderFactory = TestBed.inject(AssembliesContentProviderFactory);
      mockAssembliesContentProviderFactory.assembliesContentProviders$ = of(<any>[expectedProvider]);
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      effect.loadAssembly$.subscribe();

      actions$.next(
        AssemblyAction.assemblySelected({
          catalog: 'specialized-provider',
          itemId: 'item-id-1',
          assemblyName: 'assembly-name',
          assemblyCategory: AssemblyCategory.SpecializedBase,
        })
      );

      expect(expectedProvider.getContentDetails).toHaveBeenCalledWith('item-id-1');
    });

    [AssemblyAction.assemblySelected, SharedAssemblyTakeoffAction.takeoffAssembly].forEach((testCaseAction) => {
      it('should load additional content details from the correct provider when an assembly has been selected for takeoff', () => {
        const expectedProvider = {
          providerKey: 'test-catalog',
          getContentDetails: jest.fn().mockName('getContentDetails').mockReturnValue(of({})),
        };
        const mockAssembliesContentProviderFactory = TestBed.inject(AssembliesContentProviderFactory);
        mockAssembliesContentProviderFactory.assembliesContentProviders$ = of(<any>[expectedProvider]);
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        effect.loadAssembly$.subscribe();

        // Act
        const selectedContent = {
          catalog: 'test-catalog',
          itemId: 'item-id-1',
          assemblyName: 'assembly-name',
          assemblyCategory: AssemblyCategory.Assembly,
        };
        actions$.next(testCaseAction(selectedContent));

        // Assert
        expect(expectedProvider.getContentDetails).toHaveBeenCalledWith('item-id-1');
      });

      it('should set assembly description for assembly loaded action', () => {
        const assembly: Assembly = {
          id: undefined,
          assemblyType: AssemblyType.Length,
          catalog: 'test-catalog',
          itemId: 'item-id',
          description: undefined,
          measureType: ItemMeasureType.Count,
          items: [mockAssemblyItem()],
        };

        const expectedAssembly = mockAssembly();

        const expectedProvider = {
          providerKey: 'test-catalog',
          getContentDetails: () => of({}),
        };

        const mockAssembliesContentProviderFactory = TestBed.inject(AssembliesContentProviderFactory);
        const mockMapper = TestBed.inject(AssemblyMapperService);
        jest.spyOn(mockMapper, 'mapContentItemToAssembly').mockReturnValue(assembly);
        mockAssembliesContentProviderFactory.assembliesContentProviders$ = of(<any>[expectedProvider]);
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        const emits: any[] = [];
        effect.loadAssembly$.subscribe((action) => emits.push(action));

        // Act
        const selectedContent = {
          catalog: 'test-catalog',
          itemId: 'item-id',
          assemblyName: 'assembly',
          assemblyCategory: AssemblyCategory.Assembly,
        };
        actions$.next(testCaseAction(selectedContent));

        // Assert
        expect(emits[0]).toEqual(AssemblyAction.assemblyLoaded({ assembly: expectedAssembly }));
      });

      it('should NOT set assembly description when undefined', () => {
        const assembly: Assembly = {
          id: undefined,
          assemblyType: AssemblyType.Length,
          catalog: 'test-catalog',
          itemId: 'item-id',
          description: 'assembly',
          measureType: ItemMeasureType.Count,
          items: [mockAssemblyItem()],
        };

        const expectedAssembly = mockAssembly();

        const expectedProvider = {
          providerKey: 'test-catalog',
          getContentDetails: () => of({}),
        };

        const mockAssembliesContentProviderFactory = TestBed.inject(AssembliesContentProviderFactory);
        const mockMapper = TestBed.inject(AssemblyMapperService);
        jest.spyOn(mockMapper, 'mapContentItemToAssembly').mockReturnValue(assembly);
        mockAssembliesContentProviderFactory.assembliesContentProviders$ = of(<any>[expectedProvider]);
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        const emits: any[] = [];
        effect.loadAssembly$.subscribe((action) => emits.push(action));

        // Act
        const selectedContent = {
          catalog: 'test-catalog',
          itemId: 'item-id',
          assemblyName: undefined,
          assemblyCategory: AssemblyCategory.Assembly,
        };
        actions$.next(testCaseAction(selectedContent));

        // Assert
        expect(emits[0]).toEqual(AssemblyAction.assemblyLoaded({ assembly: expectedAssembly }));
      });

      it('should dispatch an assembly loaded action containing the assembly', () => {
        const assembly = mockAssembly();
        const expectedProvider = {
          providerKey: 'test-catalog',
          getContentDetails: () => of({}),
        };

        const mockAssembliesContentProviderFactory = TestBed.inject(AssembliesContentProviderFactory);
        const mockMapper = TestBed.inject(AssemblyMapperService);
        jest.spyOn(mockMapper, 'mapContentItemToAssembly').mockReturnValue(assembly);
        mockAssembliesContentProviderFactory.assembliesContentProviders$ = of(<any>[expectedProvider]);
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        const emits: any[] = [];
        effect.loadAssembly$.subscribe((action) => emits.push(action));

        // Act
        const selectedContent = {
          catalog: 'test-catalog',
          itemId: 'item-id',
          assemblyName: 'assembly',
          assemblyCategory: AssemblyCategory.Assembly,
        };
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

        jest.spyOn(expectedProvider, 'getContentDetails').mockReturnValue(throwError(mockError));

        const mockAssembliesContentProviderFactory = TestBed.inject(AssembliesContentProviderFactory);
        mockAssembliesContentProviderFactory.assembliesContentProviders$ = of(<any>[expectedProvider]);
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        const emits = [];
        effect.loadAssembly$.subscribe((action) => emits.push(action));

        // Act
        const selectedContent = {
          catalog: 'test-catalog',
          itemId: 'item-id',
          assemblyName: 'assembly-name',
          assemblyCategory: AssemblyCategory.Assembly,
        };
        actions$.next(testCaseAction(selectedContent));

        // Assert
        expect(emits[0]).toEqual(CoreTakeoffAction.contentLoadingFailure({ error: mockError as any }));
      });

      it('should dispatch a takeoff content loading failure action when there is no provider ', () => {
        const mockAssembliesContentProviderFactory = TestBed.inject(AssembliesContentProviderFactory);
        mockAssembliesContentProviderFactory.assembliesContentProviders$ = of(<any>[]);
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        const emits = <any>[];
        effect.loadAssembly$.subscribe((action) => emits.push(action));

        // Act
        const selectedContent = {
          catalog: 'test-catalog',
          itemId: 'item-id',
          assemblyName: 'assembly',
          assemblyCategory: AssemblyCategory.Assembly,
        };
        actions$.next(testCaseAction(selectedContent));

        // Assert
        expect(emits[0]).toEqual(
          CoreTakeoffAction.contentLoadingFailure({ error: new Error(`No provider found for catalog: test-catalog`) })
        );
      });
    });
  });

  describe('requestSpecializedStageItemsFromBaseAssemblySelection$', () => {
    it('should dispatch specializedStageItemsRequested when assemblySelected with SpecializedBase category and listId', () => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.requestSpecializedStageItemsFromBaseAssemblySelection$.subscribe((action) => emits.push(action));

      actions$.next(
        AssemblyAction.assemblySelected({
          catalog: 'catalog',
          itemId: 'item-id',
          assemblyName: 'assembly-name',
          assemblyCategory: AssemblyCategory.SpecializedBase,
          listId: 'list-123',
        })
      );

      expect(emits[0]).toEqual(
        AssemblyAction.specializedStageItemsRequested({
          id: 'list-123',
          listId: undefined,
          append: false,
        })
      );
    });

    it('should not emit when assemblyCategory is not SpecializedBase', () => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.requestSpecializedStageItemsFromBaseAssemblySelection$.subscribe((action) => emits.push(action));

      actions$.next(
        AssemblyAction.assemblySelected({
          catalog: 'catalog',
          itemId: 'item-id',
          assemblyName: 'assembly-name',
          assemblyCategory: AssemblyCategory.Assembly,
          listId: 'list-123',
        })
      );

      expect(emits).toEqual([]);
    });

    it('should not emit when listId is not provided', () => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.requestSpecializedStageItemsFromBaseAssemblySelection$.subscribe((action) => emits.push(action));

      actions$.next(
        AssemblyAction.assemblySelected({
          catalog: 'catalog',
          itemId: 'item-id',
          assemblyName: 'assembly-name',
          assemblyCategory: AssemblyCategory.SpecializedBase,
        })
      );

      expect(emits).toEqual([]);
    });

    it('should dispatch specializedStageItemsRequested when assembly selected with listId', () => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.requestSpecializedStageItemsFromBaseAssemblySelection$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        AssemblyAction.assemblySelected({
          catalog: 'test-catalog',
          itemId: 'item-id-1',
          assemblyName: 'assembly-name',
          assemblyCategory: AssemblyCategory.SpecializedBase,
          listId: 'list-123',
        })
      );

      // Assert
      expect(emits[0]).toEqual(
        AssemblyAction.specializedStageItemsRequested({
          id: 'list-123',
          listId: undefined,
          append: false,
        })
      );
    });

    it('should NOT dispatch when listId is not provided', () => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.requestSpecializedStageItemsFromBaseAssemblySelection$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        AssemblyAction.assemblySelected({
          catalog: 'test-catalog',
          itemId: 'item-id-1',
          assemblyName: 'assembly-name',
          assemblyCategory: AssemblyCategory.SpecializedBase,
        })
      );

      // Assert
      expect(emits.length).toBe(0);
    });

    it('should NOT dispatch when assemblyCategory is not SpecializedBase', () => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.requestSpecializedStageItemsFromBaseAssemblySelection$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        AssemblyAction.assemblySelected({
          catalog: 'test-catalog',
          itemId: 'item-id-1',
          assemblyName: 'assembly-name',
          assemblyCategory: AssemblyCategory.Assembly,
          listId: 'list-123',
        })
      );

      // Assert
      expect(emits.length).toBe(0);
    });
  });

  describe('requestSpecializedStageItemsFromStageItemsSelection$', () => {
    it('should dispatch specializedStageItemsRequested when selecting a List item', () => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.requestSpecializedStageItemsFromStageItemsSelection$.subscribe((action) => emits.push(action));

      actions$.next(
        AssemblyAction.specializedStageItemSelected({
          item: {
            id: 'list-id-1',
            contentType: SpecializedItemContentType.List,
            description: 'Test List',
          } as any,
        })
      );

      expect(emits[0]).toEqual(
        AssemblyAction.specializedStageItemsRequested({
          id: 'list-id-1',
          listId: 'list-id-1',
          append: true,
        })
      );
    });

    it('should not emit when contentType is not List', () => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.requestSpecializedStageItemsFromStageItemsSelection$.subscribe((action) => emits.push(action));

      actions$.next(
        AssemblyAction.specializedStageItemSelected({
          item: {
            id: 'item-id-1',
            contentType: SpecializedItemContentType.Item,
            description: 'Test Item',
          } as any,
        })
      );

      expect(emits).toEqual([]);
    });

    it('should not emit when contentType is Assembly', () => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.requestSpecializedStageItemsFromStageItemsSelection$.subscribe((action) => emits.push(action));

      actions$.next(
        AssemblyAction.specializedStageItemSelected({
          item: {
            id: 'assembly-id-1',
            contentType: SpecializedItemContentType.Assembly,
            description: 'Test Assembly',
          } as any,
        })
      );

      expect(emits).toEqual([]);
    });

    it('should dispatch specializedStageItemsRequested when a list item is selected', () => {
      const listItem: SpecializedStageItem = {
        id: 'list-456',
        contentType: SpecializedItemContentType.List,
        description: 'Child List',
        category: AssemblyCategory.SpecializedWiring as any,
      };

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.requestSpecializedStageItemsFromStageItemsSelection$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.specializedStageItemSelected({ item: listItem }));

      // Assert
      expect(emits[0]).toEqual(
        AssemblyAction.specializedStageItemsRequested({
          id: 'list-456',
          listId: 'list-456',
          append: true,
        })
      );
    });

    it('should NOT dispatch when selected item is not a List', () => {
      const itemToSelect: SpecializedStageItem = {
        id: 'item-789',
        contentType: SpecializedItemContentType.Item,
        description: 'Some Item',
        category: AssemblyCategory.SpecializedWiring as any,
        itemId: 'source-id',
      };

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.requestSpecializedStageItemsFromStageItemsSelection$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.specializedStageItemSelected({ item: itemToSelect }));

      // Assert
      expect(emits.length).toBe(0);
    });
  });

  describe('loadSpecializedStageItems$', () => {
    it('should load and map specialized stage items when specialized assembly with listId is selected', () => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const specializedStageService = TestBed.inject(SpecializedStageService);

      jest.spyOn(specializedStageService, 'getListItems').mockReturnValue(
        of([
          {
            id: 'list-item-1',
            description: 'Accessory item',
            itemProps: { itemCategory: AssemblyCategory.SpecializedAccessories },
            sourceIdentifier: 'source-1',
          },
          {
            id: 'list-item-2',
            description: 'Wiring item',
            itemProps: { itemCategory: AssemblyCategory.SpecializedWiring },
            sourceIdentifier: 'source-2',
          },
        ] as any)
      );
      jest.spyOn(specializedStageService, 'getSeededAssemblies').mockReturnValue(
        of({
          totalItems: 2,
          items: [
            {
              assemblyId: 'assembly-1',
              name: 'Wiring assembly',
              assemblyCategory: AssemblyCategory.SpecializedWiring,
            },
            {
              assemblyId: 'assembly-2',
              name: 'Accessory assembly',
              assemblyCategory: AssemblyCategory.SpecializedAccessories,
            },
          ],
        } as any)
      );
      jest.spyOn(specializedStageService, 'getHotlists').mockReturnValue(of([] as any));

      const emits = [];
      effect.loadSpecializedStageItems$.subscribe((action) => emits.push(action));

      actions$.next(
        AssemblyAction.specializedStageItemsRequested({
          id: 'list-123',
          listId: undefined,
          append: false,
        })
      );

      expect(specializedStageService.getListItems).toHaveBeenCalledWith('list-123');
      expect(specializedStageService.getSeededAssemblies).toHaveBeenCalledWith('list-123', 1, 100);
      // For base lists (listId undefined), only SpecializedAccessories category items are returned
      expect(emits[0]).toEqual(
        AssemblyAction.specializedStageItemsLoaded({
          items: [
            {
              id: 'list-item-1',
              contentType: SpecializedItemContentType.Item,
              description: 'Accessory item',
              category: AssemblyCategory.SpecializedAccessories,
              itemId: 'source-1',
              listId: undefined,
            },
            {
              id: 'assembly-2',
              contentType: SpecializedItemContentType.Assembly,
              description: 'Accessory assembly',
              category: AssemblyCategory.SpecializedAccessories,
              listId: undefined,
            },
          ],
          listId: undefined,
          append: false,
        })
      );
    });

    it('should load child list items when listId is provided', () => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const specializedStageService = TestBed.inject(SpecializedStageService);

      jest.spyOn(specializedStageService, 'getListItems').mockReturnValue(of([] as any));
      jest
        .spyOn(specializedStageService, 'getSeededAssemblies')
        .mockReturnValue(of({ totalItems: 0, items: [] } as any));
      jest
        .spyOn(specializedStageService, 'getHotlists')
        .mockReturnValue(of([{ id: 'list-1', description: 'Child List' }] as any));

      const emits = [];
      effect.loadSpecializedStageItems$.subscribe((action) => emits.push(action));

      actions$.next(
        AssemblyAction.specializedStageItemsRequested({
          id: 'list-123',
          listId: 'parent-list-1',
          append: true,
        })
      );

      expect(specializedStageService.getHotlists).toHaveBeenCalledWith('parent-list-1');
      expect(emits[0].items).toContainEqual(
        expect.objectContaining({
          id: 'list-1',
          contentType: SpecializedItemContentType.List,
          description: 'Child List',
          category: AssemblyCategory.SpecializedWiring,
          listId: 'parent-list-1',
        })
      );
    });

    it('should return cached items when append is true and parentListId matches cached items', () => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const specializedStageService = TestBed.inject(SpecializedStageService);

      const cachedItems = [
        {
          id: 'cached-item-1',
          contentType: SpecializedItemContentType.Item,
          description: 'Cached item',
          category: AssemblyCategory.SpecializedWiring,
          listId: 'parent-list-1',
          itemId: 'source-1',
        },
      ];

      storeMock.setState({
        [ASSEMBLY_TAKEOFF_FEATURE_KEY]: {
          ...initialState,
          specializedItems: cachedItems as any,
        },
      });

      const getListItemsSpy = jest.spyOn(specializedStageService, 'getListItems').mockReturnValue(of([] as any));
      jest
        .spyOn(specializedStageService, 'getSeededAssemblies')
        .mockReturnValue(of({ totalItems: 0, items: [] } as any));
      jest.spyOn(specializedStageService, 'getHotlists').mockReturnValue(of([] as any));

      const emits = [];
      effect.loadSpecializedStageItems$.subscribe((action) => emits.push(action));

      actions$.next(
        AssemblyAction.specializedStageItemsRequested({
          id: 'list-123',
          listId: 'parent-list-1',
          append: true,
        })
      );

      expect(emits[0]).toEqual(
        AssemblyAction.specializedStageItemsLoaded({
          items: cachedItems,
          listId: 'parent-list-1',
          append: true,
        })
      );
      expect(getListItemsSpy).not.toHaveBeenCalled();
    });

    it('should dispatch failure when loading specialized stage items fails', () => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const specializedStageService = TestBed.inject(SpecializedStageService);

      jest.spyOn(specializedStageService, 'getListItems').mockReturnValue(throwError(() => new Error('load failed')));

      const emits = [];
      effect.loadSpecializedStageItems$.subscribe((action) => emits.push(action));

      actions$.next(
        AssemblyAction.specializedStageItemsRequested({
          id: 'list-123',
          listId: undefined,
          append: false,
        })
      );

      expect(emits[0]).toEqual(AssemblyAction.specializedStageItemsLoadFailure());
    });
  });

  describe('loadAssemblyItem$', () => {
    const testCases = [
      { action: AssemblyItemsAction.assemblyLibraryItemAdded({ catalog: 'test-catalog', itemId: 'item-id-1' }) },
      { action: AssemblyItemsAction.assemblyFavoriteItemAdded({ catalog: 'test-catalog', itemId: 'item-id-1' }) },
    ];
    testCases.forEach((testCase) => {
      it('should load additional content details from the correct provider and emit an assemblyItemDetailsLoaded action when a library item has been added', () => {
        const assemblyItem = mockAssemblyItem();
        const expectedProvider = {
          providerKey: 'test-catalog',
          getContentDetails: jest.fn().mockName('getContentDetails').mockReturnValue(of({})),
        };
        const mockAssembliesContentProviderFactory = TestBed.inject(AssembliesContentProviderFactory);
        mockAssembliesContentProviderFactory.libraryContentProviders$ = of(<any>[expectedProvider]);
        const mockMapper = TestBed.inject(AssemblyMapperService);
        jest.spyOn(mockMapper, 'mapContentItemToAssemblyItem').mockReturnValue(assemblyItem);

        const effect = TestBed.inject(AssemblyTakeoffEffects);
        const emits = <any>[];
        effect.loadAssemblyItem$.subscribe((action) => emits.push(action));

        // Act
        actions$.next(testCase.action);

        // Assert
        expect(emits[0]).toEqual(AssemblyItemsAction.addedAssemblyItemDetailsLoaded({ item: [assemblyItem] }));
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

      const mockAssembliesContentProviderFactory = TestBed.inject(AssembliesContentProviderFactory);
      mockAssembliesContentProviderFactory.libraryContentProviders$ = of(<any>[expectedProvider]);
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = <any>[];
      effect.loadAssemblyItem$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id' };
      actions$.next(AssemblyItemsAction.assemblyLibraryItemAdded(selectedContent));

      // Assert
      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoadingFailure({ error: mockError }));
    });

    it('should dispatch a takeoff content loading failure action when there is no provider ', () => {
      const mockAssembliesContentProviderFactory = TestBed.inject(AssembliesContentProviderFactory);
      mockAssembliesContentProviderFactory.libraryContentProviders$ = of(<any>[]);
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = <any>[];
      effect.loadAssemblyItem$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id' };
      actions$.next(AssemblyItemsAction.assemblyLibraryItemAdded(selectedContent));

      // Assert
      expect(emits[0]).toEqual(
        CoreTakeoffAction.contentLoadingFailure({ error: new Error(`No provider found for catalog: test-catalog`) })
      );
    });

    it('should dispatch addedStageItemDetailsLoaded when assemblyCategory is SpecializedAccessories', () => {
      const assemblyItem = mockAssemblyItem();
      const expectedProvider = {
        providerKey: 'test-catalog',
        getContentDetails: jest.fn().mockName('getContentDetails').mockReturnValue(of({})),
      };
      const mockAssembliesContentProviderFactory = TestBed.inject(AssembliesContentProviderFactory);
      mockAssembliesContentProviderFactory.libraryContentProviders$ = of(<any>[expectedProvider]);
      const mockMapper = TestBed.inject(AssemblyMapperService);
      jest.spyOn(mockMapper, 'mapContentItemToAssemblyItem').mockReturnValue(assemblyItem);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyCategory, AssemblyCategory.SpecializedAccessories);

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = <any>[];
      effect.loadAssemblyItem$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyItemsAction.assemblyLibraryItemAdded({ catalog: 'test-catalog', itemId: 'item-id-1' }));

      // Assert
      expect(emits[0]).toEqual(AssemblyItemsAction.addedStageItemDetailsLoaded({ items: [assemblyItem] }));
    });

    it('should dispatch addedStageItemDetailsLoaded when assemblyCategory is SpecializedWiring', () => {
      const assemblyItem = mockAssemblyItem();
      const expectedProvider = {
        providerKey: 'test-catalog',
        getContentDetails: jest.fn().mockName('getContentDetails').mockReturnValue(of({})),
      };
      const mockAssembliesContentProviderFactory = TestBed.inject(AssembliesContentProviderFactory);
      mockAssembliesContentProviderFactory.libraryContentProviders$ = of(<any>[expectedProvider]);
      const mockMapper = TestBed.inject(AssemblyMapperService);
      jest.spyOn(mockMapper, 'mapContentItemToAssemblyItem').mockReturnValue(assemblyItem);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyCategory, AssemblyCategory.SpecializedWiring);

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = <any>[];
      effect.loadAssemblyItem$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyItemsAction.assemblyFavoriteItemAdded({ catalog: 'test-catalog', itemId: 'item-id-1' }));

      // Assert
      expect(emits[0]).toEqual(AssemblyItemsAction.addedStageItemDetailsLoaded({ items: [assemblyItem] }));
    });
  });

  describe('loadAddedAssemblyComponents$', () => {
    it('should load additional content details from the correct provider and emit an assemblyItemDetailsLoaded action when a assembly has been added', () => {
      const assemblyItem = mockAssemblyItem();
      const expectedProvider = {
        providerKey: 'test-catalog',
        getContentDetails: jest
          .fn()
          .mockName('getContentDetails')
          .mockReturnValue(
            of({
              children: [assemblyItem] as any,
            })
          ),
      };
      const mockAssembliesContentProviderFactory = TestBed.inject(AssembliesContentProviderFactory);
      mockAssembliesContentProviderFactory.assembliesContentProviders$ = of(<any>[expectedProvider]);
      const mockMapper = TestBed.inject(AssemblyMapperService);
      jest.spyOn(mockMapper, 'mapContentItemToAssemblyItem').mockReturnValue(assemblyItem);

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = <any>[];
      effect.loadAddedAssemblyComponents$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyItemsAction.assemblyAdded({ catalog: 'test-catalog', itemId: 'item-id-1' }));

      // Assert
      expect(emits[0]).toEqual(AssemblyItemsAction.addedAssemblyItemDetailsLoaded({ item: [assemblyItem] }));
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

      const mockAssembliesContentProviderFactory = TestBed.inject(AssembliesContentProviderFactory);
      mockAssembliesContentProviderFactory.assembliesContentProviders$ = of(<any>[expectedProvider]);
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = <any>[];
      effect.loadAddedAssemblyComponents$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id' };
      actions$.next(AssemblyItemsAction.assemblyAdded(selectedContent));

      // Assert
      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoadingFailure({ error: mockError }));
    });

    it('should dispatch a takeoff content loading failure action when there is no provider ', () => {
      const mockAssembliesContentProviderFactory = TestBed.inject(AssembliesContentProviderFactory);
      mockAssembliesContentProviderFactory.assembliesContentProviders$ = of(<any>[]);
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = <any>[];
      effect.loadAddedAssemblyComponents$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id' };
      actions$.next(AssemblyItemsAction.assemblyAdded(selectedContent));

      // Assert
      expect(emits[0]).toEqual(
        CoreTakeoffAction.contentLoadingFailure({ error: new Error(`No provider found for catalog: test-catalog`) })
      );
    });

    it('should dispatch addedStageItemDetailsLoaded when assemblyCategory is SpecializedAccessories', () => {
      const assemblyItem = mockAssemblyItem();
      const expectedProvider = {
        providerKey: 'test-catalog',
        getContentDetails: jest
          .fn()
          .mockName('getContentDetails')
          .mockReturnValue(of({ children: [assemblyItem] as any })),
      };
      const mockAssembliesContentProviderFactory = TestBed.inject(AssembliesContentProviderFactory);
      mockAssembliesContentProviderFactory.assembliesContentProviders$ = of(<any>[expectedProvider]);
      const mockMapper = TestBed.inject(AssemblyMapperService);
      jest.spyOn(mockMapper, 'mapContentItemToAssemblyItem').mockReturnValue(assemblyItem);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyCategory, AssemblyCategory.SpecializedAccessories);

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = <any>[];
      effect.loadAddedAssemblyComponents$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyItemsAction.assemblyAdded({ catalog: 'test-catalog', itemId: 'item-id-1' }));

      // Assert
      expect(emits[0]).toEqual(AssemblyItemsAction.addedStageItemDetailsLoaded({ items: [assemblyItem] }));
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
            isAssembly: true,
          } as any,
          length: undefined,
          count: undefined,
          isLinked: false,
          isLengthAndCount: false,
        })
      );
    });

    it('should map assembly loaded action into core details loaded action with length or count', () => {
      const assembly = { ...mockAssembly() };
      assembly.length = 5;
      assembly.count = 2;
      assembly.annotationGroupId = 'fake_id';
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
            isAssembly: true,
          } as any,
          length: 5,
          count: 2,
          isLinked: true,
          isLengthAndCount: false,
        })
      );
    });

    [
      { assemblyType: AssemblyType.Count, expected: false },
      { assemblyType: AssemblyType.Length, expected: false },
      { assemblyType: AssemblyType.LengthAndCount, expected: true },
    ].forEach((testcase) => {
      it('should map assembly loaded action into core details loaded action with isLengthAndCount set based on the assembly type', () => {
        const assembly = mockAssembly();
        assembly.assemblyType = testcase.assemblyType;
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
              isAssembly: true,
            } as any,
            length: undefined,
            count: undefined,
            isLinked: false,
            isLengthAndCount: testcase.expected,
          })
        );
      });
    });
  });

  describe('generateLineItem$', () => {
    it('should dispatch the takeoff orchestrator generateLineItem action', () => {
      const storeMock = TestBed.inject(Store) as MockStore;
      const designationKey = 'designation-key';
      const coreTakeoffDescription = 'core-takeoff-description';
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, {
        assemblyItems: [],
        assemblyType: AssemblyType.Count,
        assemblyCategory: 'Category',
        key: designationKey,
      } as any);
      storeMock.overrideSelector(CoreTakeoffQuery.getTakeoff, {
        catalog: 'test-catalog',
        description: coreTakeoffDescription,
        mode: TakeoffMode.Add,
        pricing: null,
        labor: null,
        itemId: 'item-id',
      } as ActiveTakeoff);
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.generateLineItem$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.takeoffCommitted());

      // Assert
      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.generateLineItem({
          estimateLineItem: expect.objectContaining({
            assemblyType: AssemblyType.Count,
            assemblyCategory: 'Category',
            catalog: 'test-catalog',
            children: [],
            isAssembly: true,
            itemDescription: designationKey + ' - ' + coreTakeoffDescription,
          }),
        })
      );
    });

    it('should dispatch the takeoff orchestrator generateLineItem action with catalog from AssemblyTakeoffQuery', () => {
      const storeMock = TestBed.inject(Store) as MockStore;
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, {
        assemblyItems: [],
        assemblyType: AssemblyType.Length,
        assemblyCategory: 'Test Category',
        contentCatalog: 'test-catalog',
      } as any);
      storeMock.overrideSelector(CoreTakeoffQuery.getTakeoff, {} as ActiveTakeoff);
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.generateLineItem$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.takeoffCommitted());

      // Assert
      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.generateLineItem({
          estimateLineItem: expect.objectContaining({
            assemblyType: AssemblyType.Length,
            assemblyCategory: 'Test Category',
            catalog: 'test-catalog',
            children: [],
            isAssembly: true,
          }),
        })
      );
    });

    it('should dispatch the takeoff orchestrator generateLineItem action with only description if no designation key provided', () => {
      const storeMock = TestBed.inject(Store) as MockStore;
      const coreTakeoffDescription = 'core-takeoff-description';
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, {
        assemblyItems: [],
        assemblyType: AssemblyType.Count,
        assemblyCategory: 'Category',
      } as any);
      storeMock.overrideSelector(CoreTakeoffQuery.getTakeoff, {
        catalog: 'test-catalog',
        description: coreTakeoffDescription,
      } as any);
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.generateLineItem$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.takeoffCommitted());

      // Assert
      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.generateLineItem({
          estimateLineItem: expect.objectContaining({
            assemblyType: AssemblyType.Count,
            assemblyCategory: 'Category',
            catalog: 'test-catalog',
            children: [],
            isAssembly: true,
            itemDescription: coreTakeoffDescription,
          }),
        })
      );
    });
  });

  describe('loadAssemblyForEdit$', () => {
    it('should dispatch AssemblyAction.assemblyLoaded action', fakeAsync(() => {
      const mockAssemblyView: AssemblyView = {
        header: {
          id: '123',
          estimateId: 'abc',
          itemId: 'assembly-id',
          catalog: 'catalog',
          itemDescription: 'description',
          assemblyType: AssemblyType.Count,
          measureType: ItemMeasureType.Count,
          annotationGroupId: 'annotation-group-id',
        },
        components: [
          {
            id: 'component-id',
            catalog: 'catalog',
            itemDescription: 'component-description',
            itemId: 'component-item-id',
            itemType: 'component-item-type',
            measureType: ItemMeasureType.Count,
            quantity: 2,
            unitPrice: 10,
            netPrice: 20,
            discountMultiplier: 1,
            priceQuantity: 1,
            labor: 3,
            laborQuantity: 1,
          },
        ],
      };

      const getAssemblySpy = jest.spyOn(assemblyTakeoffService, 'getAssembly').mockReturnValue(of(mockAssemblyView));

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.loadAssemblyForEdit$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        AssemblyTakeoffAction.assemblySelectedForEdit({ assembly: { estimateId: 'abc', id: '123' } as any })
      );
      tick(100);

      // Assert
      expect(getAssemblySpy).toHaveBeenCalledWith('abc', '123');
      expect(emits[0]).toEqual(
        expect.objectContaining({
          type: AssemblyAction.assemblyLoaded.type,
          assembly: expect.objectContaining({
            id: '123',
            itemId: 'assembly-id',
            catalog: 'catalog',
            description: 'description',
            annotationGroupId: 'annotation-group-id',
            estimateLineItemId: '123',
            items: expect.arrayContaining([
              expect.objectContaining({
                assemblyItemId: 'component-id',
                catalog: 'catalog',
                itemId: 'component-item-id',
                itemType: 'component-item-type',
                laborHours: 3,
                priceQuantity: 1,
                discountMultiplier: 1,
                totalQuantity: 2,
              }),
            ]),
          }),
        })
      );
    }));

    it('should return an error when getAssembly fails', fakeAsync(() => {
      jest.spyOn(assemblyTakeoffService, 'getAssembly').mockReturnValue(throwError('an error happened'));

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.loadAssemblyForEdit$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        AssemblyTakeoffAction.assemblySelectedForEdit({ assembly: { estimateId: 'throw', id: '123' } as any })
      );
      tick(100);

      // Assert
      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoadingFailure({ error: 'an error happened' }));
    }));
  });

  describe('assemblyLoadingForEdit$', () => {
    it('should dispatch CoreTakeoffAction.contentLoadingForEdit action', fakeAsync(() => {
      const selectedContent = { id: '123' };
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.assemblyLoadingForEdit$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        AssemblyTakeoffAction.assemblySelectedForEdit({ assembly: { estimateId: 'abc', id: '123' } as any })
      );
      tick(100);

      // Assert
      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoadingForEdit(selectedContent));
    }));
  });

  describe('pricingAndLabourDetails$', () => {
    it('should dispatch pricingAndLabourDetails', fakeAsync(() => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      const assembly = {
        estimateId: 'abc',
        id: '123',
        unitPrice: 123,
        priceQuantity: 234,
        priceTotal: 345,
        labor: 123,
        laborQuantity: 234,
        laborTotal: 345,
      };
      effect.pricingAndLabourDetails$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyTakeoffAction.assemblySelectedForEdit({ assembly: assembly as any }));
      tick(100);
      const result = {
        price: assembly.unitPrice,
        priceQuantity: assembly.priceQuantity,
        priceTotal: assembly.priceTotal,
        labor: assembly.labor,
        laborQuantity: assembly.laborQuantity,
        laborTotal: assembly.laborTotal,
      };

      // Assert
      expect(emits[0]).toEqual(expect.objectContaining(result));
    }));
  });

  describe('calculateAssemblyPriceLabor$', () => {
    function setupMockState(mockTestDataState?: Partial<AssemblyTakeoffState>) {
      const assemblyState = {
        assemblyItems: [{}],
        assemblyCategory: AssemblyCategory.Assembly,
        ...(mockTestDataState || {}),
      } as AssemblyTakeoffState;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, assemblyState);
      return assemblyState;
    }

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
      { action: AssemblyItemsAction.assemblyItemHowOftenChanged({ assemblyItemId: 'id1', frequency: 1 }) },
      { action: AssemblyItemsAction.addedAssemblyItemDetailsLoaded({ item: null }) },
      { action: AssemblyItemsAction.assemblyCustomItemAdded({ item: null }) },
      { action: AssemblyItemsAction.assemblyFavoriteItemAdded({ catalog: 'catalog', itemId: '1' }) },
      { action: AssemblyItemsAction.assemblyLibraryItemAdded({ catalog: 'catalog', itemId: '1' }) },
      { action: AssemblyAction.assemblyLoaded({ assembly: <any>{ id: '124' } }) },
      { action: AssemblyAction.lengthMultiplierChanged({ lengthMultiplier: 1.5 }) },
      { action: AssemblyAction.lengthAdditionChanged({ lengthAddition: 12 }) },
    ];
    testCases.forEach((testCase) => {
      it('should calculate the assembly price and labor using the latest values in state', fakeAsync(() => {
        const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
        jest
          .spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor')
          .mockReturnValue(of({} as AssemblyPriceLabor));

        setupMockState({
          assemblyItems: <any>[{ itemId: '123' } as Partial<AssemblyItem>],
          assemblyCount: 5,
          assemblyLength: 10.56,
        });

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
        setupMockState();
        const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
        jest.spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor').mockReturnValue(
          of(<AssemblyPriceLabor>{
            unitPrice: 1,
            totalPrice: 11,
            unitLabor: 2,
            totalLabor: 22,
          })
        );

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
        setupMockState();
        const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
        jest
          .spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor')
          .mockReturnValue(throwError('calc error'));
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        const emits = [];
        effect.calculateAssemblyPriceLabor$.subscribe((action) => emits.push(action));

        // Act
        actions$.next(testCase.action);
        tick(100);

        // Assert
        expect(emits[0]).toEqual(CoreTakeoffAction.priceAndLaborCalculatedFailure());
      }));

      it('should NOT calculate when assembly is of category "designation"', fakeAsync(() => {
        setupMockState({ assemblyCategory: AssemblyCategory.Designation });
        const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
        jest
          .spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor')
          .mockReturnValue(of({} as AssemblyPriceLabor));

        const effect = TestBed.inject(AssemblyTakeoffEffects);
        effect.calculateAssemblyPriceLabor$.subscribe();

        // Act
        actions$.next(testCase.action);
        tick(100);

        // Assert
        expect(assemblyTakeoffService.calculateLengthCountAssemblyPriceLabor).not.toHaveBeenCalled();
      }));
    });

    it('should throttle when multiple actions are received in quick succession to limit price labor calculation updates', fakeAsync(() => {
      setupMockState();
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      jest
        .spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor')
        .mockReturnValue(of({} as AssemblyPriceLabor));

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

    it('should NOT calculate when there are no assembly items', fakeAsync(() => {
      setupMockState({ assemblyItems: [] });
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      jest
        .spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor')
        .mockReturnValue(of({} as AssemblyPriceLabor));

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      effect.calculateAssemblyPriceLabor$.subscribe();

      // Act
      actions$.next(AssemblyItemsAction.assemblyItemDeleted({ assemblyItemId: 'id1' }));
      tick(100);

      // Assert
      expect(assemblyTakeoffService.calculateLengthCountAssemblyPriceLabor).not.toHaveBeenCalled();
    }));
  });

  describe('generateNewItemId$', () => {
    const testCases = [
      { action: AssemblyItemsAction.assemblyItemHowManyChanged({ assemblyItemId: 'id1', count: 5 }) },
      {
        action: AssemblyItemsAction.assemblyItemMeasureTypeChanged({
          assemblyItemId: 'id1',
          measureType: ItemMeasureType.Count,
        }),
      },
      { action: AssemblyItemsAction.assemblyItemDeleted({ assemblyItemId: 'id1' }) },
      { action: AssemblyItemsAction.assemblyItemHowOftenChanged({ assemblyItemId: 'id1', frequency: 1 }) },
      { action: AssemblyItemsAction.assemblyCustomItemAdded({ item: null }) },
      { action: AssemblyItemsAction.assemblyFavoriteItemAdded({ catalog: 'catalog', itemId: '1' }) },
      { action: AssemblyItemsAction.assemblyLibraryItemAdded({ catalog: 'catalog', itemId: '1' }) },
    ];
    testCases.forEach((testCase) => {
      it('should dispatch generateNewItemId on assembly item changes', fakeAsync(() => {
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        const emits = [];
        effect.generateNewItemId$.subscribe((action) => emits.push(action));

        // Act
        actions$.next(testCase.action);
        tick(100);

        // Assert
        expect(emits[0]).toEqual(CoreTakeoffAction.generateNewItemId());
      }));
    });
  });

  describe('updateAssemblyTakeoff$', () => {
    let mockAssemblyState: AssemblyTakeoffState;
    beforeEach(() => {
      mockAssemblyState = {
        assemblyChanges: {
          headerUpdates: {},
          newComponents: {},
          componentUpdates: {},
          deletedComponentIds: [],
        },
        originalAssembly: {},
      } as any;

      storeMock.overrideSelector(CoreTakeoffQuery.getTakeoff, { id: 'line-item-123' } as ActiveTakeoff);
    });
    describe('successful update scenarios', () => {
      it('should dispatch takeoffEditSuccess when update succeeds', () => {
        storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, mockAssemblyState);
        storeMock.overrideSelector(CoreTakeoffQuery.getTakeoff, {
          id: 'line-item-123',
          description: 'Updated assembly description',
          mode: TakeoffMode.Add,
          pricing: null,
          labor: null,
          itemId: 'item-id',
          catalog: 'catalog',
        } as ActiveTakeoff);
        jest.spyOn(assemblyTakeoffService, 'updateAssemblyTakeoff').mockReturnValue(of({ id: 'line-item-123' }));

        const effects = TestBed.inject(AssemblyTakeoffEffects);
        const emits = [];
        effects.updateAssemblyTakeoff$.subscribe((action) => emits.push(action));

        // Act
        actions$.next(AssemblyAction.takeoffEdited({ drawingId: 'drawing-123' }));

        // Assert
        expect(emits[0]).toEqual(
          CoreTakeoffAction.takeoffEditSuccess({
            id: 'line-item-123',
            description: 'Updated assembly description',
          })
        );
      });

      it('should pass description from coreTakeoff to takeoffEditSuccess action', () => {
        storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, mockAssemblyState);
        storeMock.overrideSelector(CoreTakeoffQuery.getTakeoff, {
          id: 'line-item-123',
          description: 'Test Assembly',
        } as ActiveTakeoff);
        jest.spyOn(assemblyTakeoffService, 'updateAssemblyTakeoff').mockReturnValue(of({ id: 'updated-id' }));

        const effects = TestBed.inject(AssemblyTakeoffEffects);
        const emits = [];
        effects.updateAssemblyTakeoff$.subscribe((action) => emits.push(action));

        // Act
        actions$.next(AssemblyAction.takeoffEdited({ drawingId: 'drawing-123' }));

        // Assert
        expect(emits[0]).toEqual(
          CoreTakeoffAction.takeoffEditSuccess({
            id: 'updated-id',
            description: 'Test Assembly',
          })
        );
      });
      it('should toast on success', () => {
        storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, mockAssemblyState);
        jest.spyOn(assemblyTakeoffService, 'updateAssemblyTakeoff').mockReturnValue(of({ id: 'line-item-123' }));
        const mockToastService = TestBed.inject(MepToastService);
        jest.spyOn(mockToastService, 'success');
        const effects = TestBed.inject(AssemblyTakeoffEffects);
        const emits = [];
        effects.updateAssemblyTakeoff$.subscribe((action) => emits.push(action));

        // Act
        actions$.next(AssemblyAction.takeoffEdited({ drawingId: 'drawing-123' }));

        // Assert
        expect(mockToastService.success).toHaveBeenCalled();
      });

      it('should include header updates in the request', () => {
        mockAssemblyState.assemblyChanges.headerUpdates = { description: 'Updated Description', count: 10, length: 5 };
        storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, mockAssemblyState);
        jest.spyOn(assemblyTakeoffService, 'updateAssemblyTakeoff').mockReturnValue(of({ id: 'line-item-123' }));

        const effects = TestBed.inject(AssemblyTakeoffEffects);
        effects.updateAssemblyTakeoff$.subscribe();

        // Act
        actions$.next(AssemblyAction.takeoffEdited({ drawingId: 'drawing-123' }));

        // Assert
        expect(assemblyTakeoffService.updateAssemblyTakeoff).toHaveBeenCalledWith(
          expect.objectContaining({
            headerUpdate: expect.objectContaining({
              description: 'Updated Description',
              count: 10,
              length: 5,
            }),
          })
        );
      });

      it('should include new components in the request', () => {
        mockAssemblyState.assemblyChanges.newComponents = {
          'id-1': { itemId: 'item-id-1', description: 'component-a' } as any,
          'id-2': { itemId: 'item-id-2', description: 'component-b' } as any,
        };
        storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, mockAssemblyState);
        storeMock.overrideSelector(CoreTakeoffQuery.getTakeoff, { id: 'line-item-123' } as ActiveTakeoff);
        jest.spyOn(assemblyTakeoffService, 'updateAssemblyTakeoff').mockReturnValue(of({}));

        const mockMapper = TestBed.inject(AssemblyMapperService);
        jest.spyOn(mockMapper, 'mapAssemblyItemToNewAssemblyComponent').mockImplementation((assemblyItem) => {
          return assemblyItem as any;
        });

        const effects = TestBed.inject(AssemblyTakeoffEffects);
        effects.updateAssemblyTakeoff$.subscribe();

        // Act
        actions$.next(AssemblyAction.takeoffEdited({ drawingId: 'drawing-123' }));

        // Assert
        expect(assemblyTakeoffService.updateAssemblyTakeoff).toHaveBeenCalledWith(
          expect.objectContaining({
            newComponents: expect.arrayContaining([
              expect.objectContaining({ itemId: 'item-id-1', description: 'component-a' }),
              expect.objectContaining({ itemId: 'item-id-2', description: 'component-b' }),
            ]),
          })
        );
      });

      it('should include component updates in the request', () => {
        mockAssemblyState.assemblyChanges.componentUpdates = {
          'id-1': { lineItemId: 'id-1', itemFrequency: 1, itemQuantity: 2 },
          'id-2': { lineItemId: 'id-2', itemFrequency: 3, itemQuantity: 4 },
        };
        storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, mockAssemblyState);
        jest.spyOn(assemblyTakeoffService, 'updateAssemblyTakeoff').mockReturnValue(of({}));

        const effects = TestBed.inject(AssemblyTakeoffEffects);
        effects.updateAssemblyTakeoff$.subscribe();

        // Act
        actions$.next(AssemblyAction.takeoffEdited({ drawingId: 'drawing-123' }));

        // Assert
        expect(assemblyTakeoffService.updateAssemblyTakeoff).toHaveBeenCalledWith(
          expect.objectContaining({
            componentUpdates: expect.arrayContaining([
              { lineItemId: 'id-1', itemFrequency: 1, itemQuantity: 2 },
              { lineItemId: 'id-2', itemFrequency: 3, itemQuantity: 4 },
            ]),
          })
        );
      });

      it('should include deleted component IDs in the request', () => {
        mockAssemblyState.assemblyChanges.deletedComponentIds = ['id-4', 'id-5'];
        storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, mockAssemblyState);

        jest.spyOn(assemblyTakeoffService, 'updateAssemblyTakeoff').mockReturnValue(of({}));

        const effects = TestBed.inject(AssemblyTakeoffEffects);
        effects.updateAssemblyTakeoff$.subscribe();

        // Act
        actions$.next(AssemblyAction.takeoffEdited({ drawingId: 'drawing-123' }));

        // Assert
        expect(assemblyTakeoffService.updateAssemblyTakeoff).toHaveBeenCalledWith(
          expect.objectContaining({
            deletedComponentIds: expect.arrayContaining(['id-4', 'id-5']),
          })
        );
      });

      it('should include WBS updates in the request', () => {
        mockAssemblyState.originalAssembly = { workBreakdown1: 'tag-x', workBreakdown2: 'tag-y' } as any;
        const mockSelectedTags = [
          { id: '101', treeName: 'WorkBreakdown1', nodeName: 'tag-a', forestId: '1', treeId: '1' },
          { id: '102', treeName: 'WorkBreakdown2', nodeName: 'tag-b', forestId: '1', treeId: '3' },
        ];
        jest.spyOn(mockHcuiWbsApi, 'selectedTags').mockImplementation(() => mockSelectedTags as any);

        storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, mockAssemblyState);

        jest.spyOn(assemblyTakeoffService, 'updateAssemblyTakeoff').mockReturnValue(of({}));

        let expectedUpdates = {
          1: {
            action: WbsUpdateAction.Set,
            value: 'tag-a',
            metadata: { categoryName: 'area', nodeId: '1', treeId: '2', forestId: '1' },
          },
          2: {
            action: WbsUpdateAction.Set,
            value: 'tag-b',
            metadata: { categoryName: 'phase', nodeId: '2', treeId: '3', forestId: '1' },
          },
        };

        jest.spyOn(mockWbsUpdateGenerator, 'generateWbsFieldUpdates').mockReturnValue(expectedUpdates);

        const mockExtractedValues = new Map<number, string>([
          [1, 'tag-a'],
          [3, 'tag-b'],
        ]);

        jest.spyOn(mockWbsUpdateGenerator, 'extractWbsValues').mockReturnValue(mockExtractedValues);

        const effects = TestBed.inject(AssemblyTakeoffEffects);
        effects.updateAssemblyTakeoff$.subscribe();

        // Act
        actions$.next(AssemblyAction.takeoffEdited({ drawingId: 'drawing-123' }));

        // Assert
        expect(mockWbsUpdateGenerator.generateWbsFieldUpdates).toHaveBeenCalledWith(
          mockSelectedTags,
          mockExtractedValues
        );
        expect(assemblyTakeoffService.updateAssemblyTakeoff).toHaveBeenCalledWith(
          expect.objectContaining({
            headerUpdate: expect.objectContaining({
              wbsUpdates: expectedUpdates,
            }),
          })
        );
      });

      it('should include current estimate ID', () => {
        storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, mockAssemblyState);
        jest.spyOn(mockEstimatesApi, 'selectedEstimateId').mockImplementation(() => 'estimate-123');
        jest.spyOn(assemblyTakeoffService, 'updateAssemblyTakeoff').mockReturnValue(of({}));

        const effects = TestBed.inject(AssemblyTakeoffEffects);
        effects.updateAssemblyTakeoff$.subscribe();

        // Act
        actions$.next(AssemblyAction.takeoffEdited({ drawingId: 'drawing-123' }));

        // Assert
        expect(assemblyTakeoffService.updateAssemblyTakeoff).toHaveBeenCalledWith(
          expect.objectContaining({
            estimateId: 'estimate-123',
          })
        );
      });

      it('should include assembly line item ID', () => {
        storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, mockAssemblyState);
        jest.spyOn(assemblyTakeoffService, 'updateAssemblyTakeoff').mockReturnValue(of({}));

        const effects = TestBed.inject(AssemblyTakeoffEffects);
        effects.updateAssemblyTakeoff$.subscribe();

        // Act
        actions$.next(AssemblyAction.takeoffEdited({ drawingId: 'drawing-123' }));

        // Assert
        expect(assemblyTakeoffService.updateAssemblyTakeoff).toHaveBeenCalledWith(
          expect.objectContaining({
            lineItemId: 'line-item-123',
          })
        );
      });
    });

    describe('error handling scenarios', () => {
      it('should dispatch takeoffEditFailure when API call fails', () => {
        storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, mockAssemblyState);
        jest
          .spyOn(assemblyTakeoffService, 'updateAssemblyTakeoff')
          .mockReturnValue(throwError(() => new Error('test')));

        const effects = TestBed.inject(AssemblyTakeoffEffects);
        const emits = [];
        effects.updateAssemblyTakeoff$.subscribe({ next: (action) => emits.push(action) });

        // Act
        actions$.next(AssemblyAction.takeoffEdited({ drawingId: 'drawing-123' }));

        // Assert
        expect(emits[0].type).toEqual(CoreTakeoffAction.takeoffEditFailure.type);
      });

      it('should toast when API call fails', () => {
        storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, mockAssemblyState);
        const mockToastService = TestBed.inject(MepToastService);
        jest.spyOn(mockToastService, 'error');
        jest
          .spyOn(assemblyTakeoffService, 'updateAssemblyTakeoff')
          .mockReturnValue(throwError(() => new Error('test')));

        const effects = TestBed.inject(AssemblyTakeoffEffects);
        const emits = [];
        effects.updateAssemblyTakeoff$.subscribe({ next: (action) => emits.push(action) });

        // Act
        actions$.next(AssemblyAction.takeoffEdited({ drawingId: 'drawing-123' }));

        // Assert
        expect(mockToastService.error).toHaveBeenCalled();
      });

      it('should NOT toast when API call fails with conflict error', () => {
        storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, mockAssemblyState);
        const mockToastService = TestBed.inject(MepToastService);
        jest.spyOn(mockToastService, 'error');
        jest
          .spyOn(assemblyTakeoffService, 'updateAssemblyTakeoff')
          .mockReturnValue(throwError(() => ({ status: 409 })));

        const effects = TestBed.inject(AssemblyTakeoffEffects);
        const emits = [];
        effects.updateAssemblyTakeoff$.subscribe({ next: (action) => emits.push(action) });

        // Act
        actions$.next(AssemblyAction.takeoffEdited({ drawingId: 'drawing-123' }));

        // Assert
        expect(mockToastService.error).not.toHaveBeenCalled();
      });
    });
  });

  describe('loadSpecializedStageItemDetails$', () => {
    it('should dispatch specializedStageItemDetailsLoaded when item contentType is Item', () => {
      const assemblyItem = mockAssemblyItem();
      const mockMapper = TestBed.inject(AssemblyMapperService);
      jest.spyOn(mockMapper, 'mapContentItemToAssemblyItem').mockReturnValue(assemblyItem);
      jest.spyOn(mockTrimbleLibraryContentProvider, 'getContentDetails').mockReturnValue(of({} as any));

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.loadSpecializedStageItemDetails$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        AssemblyAction.specializedStageItemSelected({
          item: {
            id: 'stage-item-1',
            itemId: 'library-item-id',
            contentType: SpecializedItemContentType.Item,
            description: 'Item',
          } as any,
        })
      );

      // Assert
      expect(mockTrimbleLibraryContentProvider.getContentDetails).toHaveBeenCalledWith('library-item-id');
      expect(emits[0]).toEqual(
        AssemblyAction.specializedStageItemDetailsLoaded({
          items: [assemblyItem],
        })
      );
    });

    it('should pass through mapped item values unchanged when contentType is Item', () => {
      const assemblyItem: AssemblyItem = { ...mockAssemblyItem(), quantity: 5, frequency: 3 };
      const mockMapper = TestBed.inject(AssemblyMapperService);
      jest.spyOn(mockMapper, 'mapContentItemToAssemblyItem').mockReturnValue(assemblyItem);
      jest.spyOn(mockTrimbleLibraryContentProvider, 'getContentDetails').mockReturnValue(of({} as any));

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.loadSpecializedStageItemDetails$.subscribe((action) => emits.push(action));

      actions$.next(
        AssemblyAction.specializedStageItemSelected({
          item: {
            id: 'stage-item-1',
            itemId: 'library-item-id',
            contentType: SpecializedItemContentType.Item,
            calculationBase: 'Count',
          } as any,
        })
      );

      const loadedAction = emits[0] as ReturnType<typeof AssemblyAction.specializedStageItemDetailsLoaded>;
      expect(loadedAction.items[0].quantity).toBe(5);
      expect(loadedAction.items[0].frequency).toBe(3);
    });

    it('should dispatch specializedStageItemDetailsLoaded with children when contentType is Assembly', () => {
      const childItem = mockAssemblyItem();
      const mockMapper = TestBed.inject(AssemblyMapperService);
      jest.spyOn(mockMapper, 'mapContentItemToAssemblyItem').mockReturnValue(childItem);
      jest
        .spyOn(mockSeededWorkbenchAssembliesProvider, 'getContentDetails')
        .mockReturnValue(of({ children: [{}, {}] } as any));

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.loadSpecializedStageItemDetails$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        AssemblyAction.specializedStageItemSelected({
          item: {
            id: 'assembly-stage-item-1',
            contentType: SpecializedItemContentType.Assembly,
            description: 'Assembly',
          } as any,
        })
      );

      // Assert
      expect(mockSeededWorkbenchAssembliesProvider.getContentDetails).toHaveBeenCalledWith('assembly-stage-item-1');
      const loadedAction = emits[0] as ReturnType<typeof AssemblyAction.specializedStageItemDetailsLoaded>;
      expect(loadedAction.items).toHaveLength(2);
    });

    it('should dispatch specializedStageItemDetailsLoadFailure when getContentDetails fails', () => {
      jest
        .spyOn(mockTrimbleLibraryContentProvider, 'getContentDetails')
        .mockReturnValue(throwError(() => new Error('load failed')));

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.loadSpecializedStageItemDetails$.subscribe((action) => emits.push(action));

      actions$.next(
        AssemblyAction.specializedStageItemSelected({
          item: {
            id: 'stage-item-1',
            itemId: 'library-item-id',
            contentType: SpecializedItemContentType.Item,
          } as any,
        })
      );

      expect(emits[0]).toEqual(AssemblyAction.specializedStageItemDetailsLoadFailure());
    });
  });

  describe('calculateAssemblyPriceLabor$ stage context', () => {
    function setupStageMockState(overrides?: Partial<AssemblyTakeoffState>) {
      const assemblyState = {
        assemblyItems: [{}],
        assemblyCategory: AssemblyCategory.SpecializedAccessories,
        selectedStageItem: { id: 'stage-item-1' },
        ...overrides,
      } as AssemblyTakeoffState;
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, assemblyState);
      return assemblyState;
    }

    it('should dispatch both priceAndLaborCalculated and stagePriceAndLaborCalculated when in stage context', fakeAsync(() => {
      setupStageMockState();
      jest
        .spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor')
        .mockReturnValue(of(<AssemblyPriceLabor>{ unitPrice: 5, totalPrice: 50, unitLabor: 2, totalLabor: 20 }));

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.calculateAssemblyPriceLabor$.subscribe((action) => emits.push(action));

      actions$.next(AssemblyAction.stageCountChanged({ count: 3 }));
      tick(100);

      expect(emits.length).toBe(2);
      expect(emits[0]).toEqual(
        CoreTakeoffAction.priceAndLaborCalculated({
          price: 5,
          priceQuantity: 1,
          priceTotal: 50,
          labor: 2,
          laborQuantity: 1,
          laborTotal: 20,
        })
      );
      expect(emits[1]).toEqual(AssemblyAction.stagePriceAndLaborCalculated({ totalPrice: 50, totalLabor: 20 }));
    }));

    it('should dispatch both priceAndLaborCalculated and stagePriceAndLaborCalculated when lengthMultiplierChanged fires in stage context', fakeAsync(() => {
      setupStageMockState();
      jest
        .spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor')
        .mockReturnValue(of(<AssemblyPriceLabor>{ unitPrice: 5, totalPrice: 50, unitLabor: 2, totalLabor: 20 }));

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.calculateAssemblyPriceLabor$.subscribe((action) => emits.push(action));

      actions$.next(AssemblyAction.lengthMultiplierChanged({ lengthMultiplier: 1.2 }));
      tick(100);

      expect(emits.length).toBe(2);
      expect(emits[0].type).toBe(CoreTakeoffAction.priceAndLaborCalculated.type);
      expect(emits[1]).toEqual(AssemblyAction.stagePriceAndLaborCalculated({ totalPrice: 50, totalLabor: 20 }));
    }));

    it('should NOT dispatch calculateAssemblyPriceLabor$ when assemblyCountChanged fires in stage context', fakeAsync(() => {
      setupStageMockState();
      jest
        .spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor')
        .mockReturnValue(of(<AssemblyPriceLabor>{ unitPrice: 5, totalPrice: 50, unitLabor: 2, totalLabor: 20 }));

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      effect.calculateAssemblyPriceLabor$.subscribe();

      actions$.next(AssemblyAction.assemblyCountChanged({ count: 5 }));
      tick(100);

      expect(assemblyTakeoffService.calculateLengthCountAssemblyPriceLabor).not.toHaveBeenCalled();
    }));

    it('should NOT dispatch calculateAssemblyPriceLabor$ when assemblyLengthChanged fires in stage context', fakeAsync(() => {
      setupStageMockState();
      jest
        .spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor')
        .mockReturnValue(of(<AssemblyPriceLabor>{ unitPrice: 5, totalPrice: 50, unitLabor: 2, totalLabor: 20 }));

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      effect.calculateAssemblyPriceLabor$.subscribe();

      actions$.next(AssemblyAction.assemblyLengthChanged({ length: 10 }));
      tick(100);

      expect(assemblyTakeoffService.calculateLengthCountAssemblyPriceLabor).not.toHaveBeenCalled();
    }));

    it('should dispatch only priceAndLaborCalculated (not stagePriceAndLaborCalculated) outside stage context', fakeAsync(() => {
      const assemblyState = {
        assemblyItems: [{}],
        assemblyCategory: AssemblyCategory.Assembly,
        selectedStageItem: undefined,
      } as AssemblyTakeoffState;
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, assemblyState);
      jest
        .spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor')
        .mockReturnValue(of(<AssemblyPriceLabor>{ unitPrice: 5, totalPrice: 50, unitLabor: 2, totalLabor: 20 }));

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.calculateAssemblyPriceLabor$.subscribe((action) => emits.push(action));

      actions$.next(AssemblyAction.assemblyCountChanged({ count: 3 }));
      tick(100);

      expect(emits.length).toBe(1);
      expect(emits[0].type).toBe(CoreTakeoffAction.priceAndLaborCalculated.type);
    }));
  });

  describe('loadSpecializedStageItems$', () => {
    it('should return cached list items when available', fakeAsync(() => {
      const cachedItems: SpecializedStageItem[] = [
        {
          id: 'item-1',
          contentType: SpecializedItemContentType.Item,
          description: 'Cached Item',
          category: AssemblyCategory.SpecializedWiring as any,
          listId: 'parent-list',
        },
      ];

      storeMock.overrideSelector(AssemblyTakeoffQuery.getSpecializedItems, cachedItems);

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.loadSpecializedStageItems$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        AssemblyAction.specializedStageItemsRequested({
          id: 'some-list',
          listId: 'parent-list',
          append: true,
        })
      );

      tick();

      // Assert
      expect(emits[0]).toEqual(
        AssemblyAction.specializedStageItemsLoaded({
          items: cachedItems,
          listId: 'parent-list',
          append: true,
        })
      );
    }));

    it('should load specialized content when cache is empty', fakeAsync(() => {
      storeMock.overrideSelector(AssemblyTakeoffQuery.getSpecializedItems, []);
      mockSpecializedStageService.getListItems = jest.fn().mockReturnValue(of([] as any));
      mockSpecializedStageService.getSeededAssemblies = jest
        .fn()
        .mockReturnValue(of({ totalItems: 0, items: [] } as any));
      mockSpecializedStageService.getHotlists = jest.fn().mockReturnValue(of([] as any));

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.loadSpecializedStageItems$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        AssemblyAction.specializedStageItemsRequested({
          id: 'new-list',
          listId: undefined,
          append: false,
        })
      );

      tick();

      // Assert
      expect(emits.length).toBeGreaterThan(0);
      expect(mockSpecializedStageService.getListItems).toHaveBeenCalledWith('new-list');
    }));
  });

  describe('loadSpecializedStageItemDetails$', () => {
    it('should NOT dispatch when selected item is a List', fakeAsync(() => {
      const listItem: SpecializedStageItem = {
        id: 'list-123',
        contentType: SpecializedItemContentType.List,
        description: 'List Item',
        category: AssemblyCategory.SpecializedWiring as any,
      };

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.loadSpecializedStageItemDetails$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.specializedStageItemSelected({ item: listItem }));

      tick();

      // Assert
      expect(emits.length).toBe(0);
    }));

    it('should load details for Item content type', fakeAsync(() => {
      const itemToLoad: SpecializedStageItem = {
        id: 'item-456',
        contentType: SpecializedItemContentType.Item,
        description: 'Test Item',
        category: AssemblyCategory.SpecializedWiring as any,
        itemId: 'source-id',
      };

      const mockContentItem = { id: 'source-id', description: 'Test Item' };
      mockTrimbleLibraryContentProvider.getContentDetails = jest.fn().mockReturnValue(of(mockContentItem));

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.loadSpecializedStageItemDetails$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.specializedStageItemSelected({ item: itemToLoad }));

      tick();

      // Assert
      expect(mockTrimbleLibraryContentProvider.getContentDetails).toHaveBeenCalledWith('source-id');
      expect(emits.length).toBeGreaterThan(0);
    }));

    it('should use seeded workbench provider for Assembly content type', fakeAsync(() => {
      const assemblyItem: SpecializedStageItem = {
        id: 'assembly-789',
        contentType: SpecializedItemContentType.Assembly,
        description: 'Test Assembly',
        category: AssemblyCategory.SpecializedWiring as any,
      };

      const mockContentItem = { id: 'assembly-789', children: [] };
      mockSeededWorkbenchAssembliesProvider.getContentDetails = jest.fn().mockReturnValue(of(mockContentItem));

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.loadSpecializedStageItemDetails$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.specializedStageItemSelected({ item: assemblyItem }));

      tick();

      // Assert
      expect(mockSeededWorkbenchAssembliesProvider.getContentDetails).toHaveBeenCalledWith('assembly-789');
    }));
  });

  describe('designationDrawAndCommit$', () => {
    it('should draw search results, set annotation groups, select assembly for takeoff, and dispatch takeoffCommitted when assemblyLoaded fires', fakeAsync(() => {
      const resultsToDraw: ResultsToDraw = { matches: [{ id: 'match-1' }, { id: 'match-2' }] } as any;
      const annotationGroups = [{ id: 'group-1' }] as any[];
      mockSharedGraphicalTakeoffApi.drawSearchResults = jest.fn().mockReturnValue(annotationGroups);
      mockTakeoffOrchestratorApi.setTakeoffAnnotationGroups = jest.fn();
      mockAssemblyFacade.assemblySelectedForTakeoff = jest.fn();
      mockCoreTakeoffApi.updateTakeoffCount = jest.fn();

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.designationDrawAndCommit$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.designationDrawAndCommit({ resultsToDraw, itemId: 'item-1', name: 'my-assembly' }));
      actions$.next(AssemblyAction.assemblyLoaded({ assembly: {} as any }));

      tick();

      // Assert
      expect(mockSharedGraphicalTakeoffApi.drawSearchResults).toHaveBeenCalledWith(resultsToDraw);
      expect(mockTakeoffOrchestratorApi.setTakeoffAnnotationGroups).toHaveBeenCalledWith(annotationGroups);
      expect(mockAssemblyFacade.assemblySelectedForTakeoff).toHaveBeenCalledWith(
        expect.any(String),
        'item-1',
        'my-assembly',
        AssemblyCategory.Designation
      );
      expect(mockCoreTakeoffApi.updateTakeoffCount).toHaveBeenCalledWith(2);
      expect(emits[0]).toEqual(AssemblyAction.takeoffCommitted());
    }));

    it('should not emit until assemblyLoaded fires', fakeAsync(() => {
      const resultsToDraw: ResultsToDraw = { matches: [] } as any;
      mockSharedGraphicalTakeoffApi.drawSearchResults = jest.fn().mockReturnValue([]);
      mockTakeoffOrchestratorApi.setTakeoffAnnotationGroups = jest.fn();
      mockAssemblyFacade.assemblySelectedForTakeoff = jest.fn();

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits: any[] = [];
      effect.designationDrawAndCommit$.subscribe((action) => emits.push(action));

      // Act — dispatch trigger but not assemblyLoaded
      actions$.next(AssemblyAction.designationDrawAndCommit({ resultsToDraw, itemId: 'item-1', name: 'my-assembly' }));

      tick();

      // Assert
      expect(emits).toHaveLength(0);
    }));
  });

  describe('designationCommitCompleted$', () => {
    it('should call notifyDesignationCommitCompleted on the facade when takeoffCommitSuccess fires after designationDrawAndCommit', fakeAsync(() => {
      mockAssemblyFacade.notifyDesignationCommitCompleted = jest.fn();
      mockSharedGraphicalTakeoffApi.drawSearchResults = jest.fn().mockReturnValue([]);
      mockTakeoffOrchestratorApi.setTakeoffAnnotationGroups = jest.fn();
      mockAssemblyFacade.assemblySelectedForTakeoff = jest.fn();
      const resultsToDraw: ResultsToDraw = { matches: [] } as any;

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      effect.designationCommitCompleted$.subscribe();

      // Act
      actions$.next(AssemblyAction.designationDrawAndCommit({ resultsToDraw, itemId: 'item-1', name: 'my-assembly' }));
      actions$.next(CoreTakeoffAction.takeoffCommitSuccess());

      tick();

      // Assert
      expect(mockAssemblyFacade.notifyDesignationCommitCompleted).toHaveBeenCalledTimes(1);
    }));

    it('should not call notifyDesignationCommitCompleted before takeoffCommitSuccess fires', fakeAsync(() => {
      mockAssemblyFacade.notifyDesignationCommitCompleted = jest.fn();
      mockSharedGraphicalTakeoffApi.drawSearchResults = jest.fn().mockReturnValue([]);
      mockTakeoffOrchestratorApi.setTakeoffAnnotationGroups = jest.fn();
      mockAssemblyFacade.assemblySelectedForTakeoff = jest.fn();
      const resultsToDraw: ResultsToDraw = { matches: [] } as any;

      const effect = TestBed.inject(AssemblyTakeoffEffects);
      effect.designationCommitCompleted$.subscribe();

      // Act — trigger without commit success
      actions$.next(AssemblyAction.designationDrawAndCommit({ resultsToDraw, itemId: 'item-1', name: 'my-assembly' }));

      tick();

      // Assert
      expect(mockAssemblyFacade.notifyDesignationCommitCompleted).not.toHaveBeenCalled();
    }));
  });
});
