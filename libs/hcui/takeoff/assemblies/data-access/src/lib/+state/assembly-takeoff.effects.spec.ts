import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AssemblyCategory, AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { Assembly, AssemblyItem, AssemblyPriceLabor } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { CoreTakeoffAction, CoreTakeoffQuery } from '@hcworkspace/hcui/takeoff/core/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cloneDeep } from 'lodash';
import { MockService } from 'ng-mocks';
import { Subject, of, throwError } from 'rxjs';
import * as AssemblyTakeoffAction from '../../lib/+state/shared/assembly-takeoff.actions';
import { AssemblyTakeoffService } from '../services/assembly-takeoff.service';
import * as AssemblyItemsAction from './assembly-items/assembly-items.actions';
import { AssemblyTakeoffEffects } from './assembly-takeoff.effects';
import { ASSEMBLY_TAKEOFF_FEATURE_KEY, AssemblyTakeoffState, initialState } from './assembly-takeoff.reducer';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';
import * as AssemblyAction from './assembly/assembly.actions';
import * as SharedAssemblyTakeoffAction from './shared/assembly-takeoff.actions';
import { AssembliesContentProviderFactory } from '../services/assemblies-content-provider-factory';
describe('AssemblyTakeoffEffects', () => {
  let actions$: Subject<Action>;
  let assemblyTakeoffService: AssemblyTakeoffService;

  beforeEach(() => {
    actions$ = new Subject();

    let mockAssembliesContentProviderFactory = {
      assembliesContentProviders$: [],
      libraryContentProviders$: [],
    };

    assemblyTakeoffService = MockService(AssemblyTakeoffService, {
      calculateLengthCountAssemblyPriceLabor: () => of({} as AssemblyPriceLabor),
      getAssemblyContents: (estimateId, assemblyLineItemId) => {
        return of([{}] as EstimateLineItem[]);
      },
    });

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
        { provide: AssembliesContentProviderFactory, useFactory: () => mockAssembliesContentProviderFactory },
        { provide: AssemblyTakeoffService, useFactory: () => assemblyTakeoffService },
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
        const loadingContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
        const effect = TestBed.inject(AssemblyTakeoffEffects);
        const emits = [];
        effect.takeoffLoading$.subscribe((action) => emits.push(action));

        // Act
        actions$.next(testCaseAction(selectedContent));

        expect(emits[0]).toEqual(CoreTakeoffAction.contentLoading(loadingContent));
      });
    });
  });

  describe('loadAssembly$', () => {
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
    });
  });

  describe('loadRecommendedAssembly$', () => {
    it('should load additional content details from the correct provider when an assembly has been selected for takeoff', () => {
      const expectedProvider = {
        providerKey: 'test-catalog',
        getContentDetails: jest.fn().mockName('getContentDetails').mockReturnValue(of({})),
      };
      const mockAssembliesContentProviderFactory = TestBed.inject(AssembliesContentProviderFactory);
      mockAssembliesContentProviderFactory.assembliesContentProviders$ = of(<any>[expectedProvider]);
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      effect.loadRecommendedAssembly$.subscribe();

      // Act
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1', annotationGroup: <any>{ id: '123' } };
      actions$.next(SharedAssemblyTakeoffAction.takeoffRecommendedAssembly(selectedContent));

      // Assert
      expect(expectedProvider.getContentDetails).toHaveBeenCalledWith('item-id-1');
    });

    it('should set the annoationGroupId and the count to the number of annotations and the length to undefined', () => {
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
      effect.loadRecommendedAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = {
        catalog: 'test-catalog',
        itemId: 'item-id-1',
        annotationGroup: <any>{ id: '123', annotations: [{ id: 1 }, { id: 1 }] },
      };
      actions$.next(SharedAssemblyTakeoffAction.takeoffRecommendedAssembly(selectedContent));

      // Assert
      expect(emits[0]).toEqual(
        AssemblyAction.assemblyLoaded({
          assembly: <any>expect.objectContaining({ annotationGroupId: '123', count: 2, length: undefined }),
        })
      );
    });

    it('should set the annoationGroupId and the count to undefined if annotations group is null', () => {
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
      effect.loadRecommendedAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1', annotationGroup: null };
      actions$.next(SharedAssemblyTakeoffAction.takeoffRecommendedAssembly(selectedContent));

      // Assert
      expect(emits[0]).toEqual(
        AssemblyAction.assemblyLoaded({
          assembly: <any>expect.objectContaining({ annotationGroupId: undefined, count: undefined, length: undefined }),
        })
      );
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
      effect.loadRecommendedAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id', annotationGroup: <any>{ id: '123' } };
      actions$.next(SharedAssemblyTakeoffAction.takeoffRecommendedAssembly(selectedContent));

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
      effect.loadRecommendedAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id', annotationGroup: <any>{ id: '123' } };
      actions$.next(SharedAssemblyTakeoffAction.takeoffRecommendedAssembly(selectedContent));

      // Assert
      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoadingFailure({ error: mockError as any }));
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
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, {
        assemblyItems: [],
        assemblyType: AssemblyType.Count,
        assemblyCategory: 'Category',
      } as any);
      storeMock.overrideSelector(CoreTakeoffQuery.getTakeoff, { catalog: 'test-catalog' } as any);
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.generateLineItem$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.takeoffCommitted({}));

      // Assert
      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.generateLineItem({
          estimateLineItem: expect.objectContaining({
            assemblyType: AssemblyType.Count,
            assemblyCategory: 'Category',
            catalog: 'test-catalog',
            children: [],
            isAssembly: true,
          }),
          annotationGroups: undefined,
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
      storeMock.overrideSelector(CoreTakeoffQuery.getTakeoff, {} as any);
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.generateLineItem$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.takeoffCommitted({}));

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
          annotationGroups: undefined,
        })
      );
    });

    it('should pass annotationGroups to generateLineItem action and include drawingId from the first annotation group', () => {
      const annotationGroups = [
        {
          id: 'group1',
          annotations: [{ id: '1' }],
          drawingId: 'drawing1',
          estimateId: 'estimate1',
          estimateLineItemId: 'lineItem1',
        },
      ] as any[];

      const storeMock = TestBed.inject(Store) as MockStore;
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, {
        assemblyItems: [],
        assemblyType: AssemblyType.Count,
      } as any);
      storeMock.overrideSelector(CoreTakeoffQuery.getTakeoff, { catalog: 'test-catalog' } as any);
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.generateLineItem$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.takeoffCommitted({ annotationGroups }));

      // Assert
      expect(emits[0]).toEqual(
        TakeoffOrchestratorAction.generateLineItem({
          estimateLineItem: expect.objectContaining({
            drawingId: 'drawing1',
          }),
          annotationGroups,
        })
      );
    });
  });

  describe('editLineItem$', () => {
    it('should dispatch the takeoff orchestrator editLineItem action and set the catalog to the assemblyTakeoff value if set', () => {
      const testDrawingId = 'test-drawing-id';
      const storeMock = TestBed.inject(Store) as MockStore;
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, {
        assemblyType: AssemblyType.LengthAndCount,
        contentCatalog: Catalog.Assemblies,
        annotationGroupId: '123',
        assemblyItems: [
          {
            itemId: '1234',
          },
        ],
      } as any);
      storeMock.overrideSelector(CoreTakeoffQuery.getTakeoff, {
        count: 15,
        length: 25,
        id: '567',
        catalog: Catalog.Custom,
      } as any);
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.editLineItem$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.takeoffEdited({ drawingId: testDrawingId }));

      // Assert
      expect(emits[0]).toEqual(
        expect.objectContaining(
          TakeoffOrchestratorAction.editLineItem({
            estimateLineItem: {
              assemblyCount: 15,
              assemblyLength: 25,
              assemblyType: AssemblyType.LengthAndCount,
              catalog: Catalog.Assemblies,
              children: [expect.objectContaining({ itemId: '1234' })],
              isAssembly: true,
              annotationGroupId: '123',
              id: '567',
              drawingId: testDrawingId,
            },
          } as any)
        )
      );
    });

    it('should dispatch the takeoff orchestrator editLineItem action and set the catalog to the takeoff value if assembly takeoff catalog notset', () => {
      const testDrawingId = 'drawing-id-from-action';
      const storeMock = TestBed.inject(Store) as MockStore;
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, {
        assemblyType: AssemblyType.LengthAndCount,
        contentCatalog: undefined,
        annotationGroupId: '123',
        assemblyItems: [
          {
            itemId: '1234',
          },
        ],
      } as any);
      storeMock.overrideSelector(CoreTakeoffQuery.getTakeoff, {
        count: 15,
        length: 25,
        id: '567',
        catalog: Catalog.Custom,
      } as any);
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.editLineItem$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.takeoffEdited({ drawingId: testDrawingId }));

      // Assert
      expect(emits[0]).toEqual(
        expect.objectContaining(
          TakeoffOrchestratorAction.editLineItem({
            estimateLineItem: {
              assemblyCount: 15,
              assemblyLength: 25,
              assemblyType: AssemblyType.LengthAndCount,
              catalog: Catalog.Custom,
              children: [expect.objectContaining({ itemId: '1234' })],
              isAssembly: true,
              annotationGroupId: '123',
              id: '567',
              drawingId: testDrawingId,
            },
          } as any)
        )
      );
    });

    it('should dispatch the takeoff orchestrator editLineItem action and set assembly count and length to undefined if not set', () => {
      const testDrawingId = 'another-drawing-id';
      const storeMock = TestBed.inject(Store) as MockStore;
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyTakeoffState, {
        assemblyType: AssemblyType.LengthAndCount,
        annotationGroupId: '123',
        assemblyItems: [
          {
            itemId: '1234',
          },
        ],
        contentCatalog: Catalog.Assemblies,
      } as any);
      storeMock.overrideSelector(CoreTakeoffQuery.getTakeoff, {
        count: null,
        length: null,
        id: '567',
      } as any);
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.editLineItem$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(AssemblyAction.takeoffEdited({ drawingId: testDrawingId }));

      // Assert
      expect(emits[0]).toEqual(
        expect.objectContaining(
          TakeoffOrchestratorAction.editLineItem({
            estimateLineItem: {
              assemblyCount: undefined,
              assemblyLength: undefined,
              assemblyType: AssemblyType.LengthAndCount,
              catalog: Catalog.Assemblies,
              children: [expect.objectContaining({ itemId: '1234' })],
              isAssembly: true,
              annotationGroupId: '123',
              id: '567',
              drawingId: testDrawingId,
            },
          } as any)
        )
      );
    });
  });

  describe('loadAssemblyForEdit$', () => {
    it('should dispatch AssemblyAction.assemblyLoaded action', fakeAsync(() => {
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.loadAssemblyForEdit$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        AssemblyTakeoffAction.assemblySelectedForEdit({ assembly: { estimateId: 'abc', id: '123' } as any })
      );
      tick(100);

      const item = emits[0].assembly.items[0];
      // Assert
      expect(emits[0]).toEqual(
        expect.objectContaining(
          AssemblyAction.assemblyLoaded({
            assembly: {
              id: '123',
              assemblyType: undefined,
              catalog: undefined,
              description: undefined,
              itemId: undefined,
              annotationGroupId: undefined,
              items: [
                {
                  assemblyItemId: item.assemblyItemId,
                  catalog: undefined,
                  calculationBase: undefined,
                  catalogNumber: undefined,
                  componentProperties: undefined,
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
                  unitPrice: undefined,
                  laborValues: undefined,
                  discountMultiplier: item.discountMultiplier,
                  netPrice: item.netPrice,
                  priceOrigin: item.priceOrigin,
                  laborOrigin: item.laborOrigin,
                  laborType: item.laborType,
                },
              ],
              measureType: undefined,
              length: undefined,
              count: undefined,
              estimateLineItemId: '123',
            },
          } as any)
        )
      );
    }));

    it('should return an error when getAssemblyContents fails', fakeAsync(() => {
      jest.spyOn(assemblyTakeoffService, 'getAssemblyContents').mockReturnValue(throwError('an error happened'));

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

  describe('recommendedAssemblyTakeoffLoading$', () => {
    it('should dispatch CoreTakeoffAction.contentLoading action when takeoffRecommendedAssembly is dispatched', fakeAsync(() => {
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1', annotationGroup: <any>{ id: '123' } };
      const expectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.recommendedAssemblyTakeoffLoading$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(SharedAssemblyTakeoffAction.takeoffRecommendedAssembly(selectedContent));

      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoading(expectedContent));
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
      { action: AssemblyItemsAction.assemblyItemDetailsLoaded({ item: null }) },
      { action: AssemblyItemsAction.assemblyCustomItemAdded({ item: null }) },
      { action: AssemblyItemsAction.assemblyFavoriteItemAdded({ catalog: 'catalog', itemId: '1' }) },
      { action: AssemblyItemsAction.assemblyLibraryItemAdded({ catalog: 'catalog', itemId: '1' }) },
      { action: AssemblyAction.assemblyLoaded({ assembly: <any>{ id: '124' } }) },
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
});
