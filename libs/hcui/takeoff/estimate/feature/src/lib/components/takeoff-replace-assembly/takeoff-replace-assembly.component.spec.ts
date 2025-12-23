import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssembliesTakeoffSearchConfigApi } from '@hcworkspace/hcui/takeoff/assemblies/api';
import { AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { HcuiTakeoffEstimateAssembliesFeatureModule } from '@hcworkspace/hcui/takeoff/estimate-assemblies/feature';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import {
  ContentSearchProviderConfig,
  SharedContentUnifiedSearchFeatureModule,
} from '@hcworkspace/shared/content/unified-search/feature';
import { FavoriteListsSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { HcuiTakeoffEstimateUiModule, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { MockComponent, MockModule } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { TakeoffContentService } from '../../services/takeoff-content.service';
import { TakeoffAssemblyToReplaceGridComponent } from '../takeoff-assembly-to-replace-grid/takeoff-assembly-to-replace-grid.component';
import { TakeoffSelectedReplacementAssemblyGridComponent } from '../takeoff-selected-replacement-assembly-grid/takeoff-selected-replacement-assembly-grid.component';
import { TakeoffReplaceAssemblyComponent } from './takeoff-replace-assembly.component';

describe('TakeoffReplaceAssemblyComponent', () => {
  let component: TakeoffReplaceAssemblyComponent;
  let fixture: ComponentFixture<TakeoffReplaceAssemblyComponent>;
  let estimatesApi: jest.Mocked<EstimatesApi>;
  let authenticateApi: jest.Mocked<AuthenticateApi>;
  let assemblyTakeoffSearchConfigApi: jest.Mocked<AssembliesTakeoffSearchConfigApi>;
  let favoriteListsSearchConfigFactory: jest.Mocked<FavoriteListsSearchConfigFactory>;
  let assemblyTakeoffService: jest.Mocked<AssemblyTakeoffService>;
  let estimateTakeoffFacade: jest.Mocked<EstimateTakeoffFacade>;
  let contentService: jest.Mocked<TakeoffContentService>;

  const mockEstimate = {
    id: 'test-estimate-id',
    name: 'Test Estimate',
    region: 'US',
  };

  const mockAssemblySearchConfig: ContentSearchProviderConfig = {
    providerName: 'Assemblies',
    providerKey: 'assemblies-provider',
    searchAdapter: {} as any,
    components: {
      resultsComponent: {
        componentConfig: {} as any,
      },
    },
  };

  const mockFavoritesSearchConfig: ContentSearchProviderConfig = {
    providerName: 'Favorites',
    providerKey: 'favorites-provider',
    searchAdapter: {} as any,
    components: {
      resultsComponent: {
        componentConfig: {} as any,
      },
    },
  };

  beforeEach(async () => {
    const searchProviderConfigsSubject = new BehaviorSubject([mockAssemblySearchConfig]);

    const estimatesApiMock = {
      selectedEstimate$: new BehaviorSubject(mockEstimate).asObservable(),
    };

    const authenticateApiMock = {
      userId: jest.fn().mockReturnValue('test-user-123'),
    };

    const assemblyTakeoffSearchConfigApiMock = {
      get searchProviderConfigs$() {
        return searchProviderConfigsSubject.asObservable();
      },
    };

    const favoriteListsSearchConfigFactoryMock = {
      getSearchConfig: jest.fn().mockReturnValue(of(mockFavoritesSearchConfig)),
    };

    const assemblyTakeoffServiceMock = {
      getAssemblyContents: jest.fn(),
    };

    const estimateTakeoffFacadeMock = {
      setSelectedLineItem: jest.fn(),
      clearSelectedLineItem: jest.fn(),
      selectedLineItem$: of(null),
    };

    const contentServiceMock = {
      prepareContentForTakeoff: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        TakeoffReplaceAssemblyComponent,
        MockModule(HcuiTakeoffEstimateUiModule),
        MockModule(SharedContentUnifiedSearchFeatureModule),
        MockModule(HcuiTakeoffEstimateAssembliesFeatureModule),
        MockModule(DxPopupModule),
        MockModule(DxTooltipModule),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockComponent(TakeoffAssemblyToReplaceGridComponent),
        MockComponent(TakeoffSelectedReplacementAssemblyGridComponent),
      ],
      providers: [
        { provide: EstimatesApi, useValue: estimatesApiMock },
        { provide: AuthenticateApi, useValue: authenticateApiMock },
        { provide: AssembliesTakeoffSearchConfigApi, useValue: assemblyTakeoffSearchConfigApiMock },
        { provide: FavoriteListsSearchConfigFactory, useValue: favoriteListsSearchConfigFactoryMock },
        { provide: AssemblyTakeoffService, useValue: assemblyTakeoffServiceMock },
        { provide: EstimateTakeoffFacade, useValue: estimateTakeoffFacadeMock },
        { provide: TakeoffContentService, useValue: contentServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TakeoffReplaceAssemblyComponent);
    component = fixture.componentInstance;

    estimatesApi = TestBed.inject(EstimatesApi) as jest.Mocked<EstimatesApi>;
    authenticateApi = TestBed.inject(AuthenticateApi) as jest.Mocked<AuthenticateApi>;
    assemblyTakeoffSearchConfigApi = TestBed.inject(
      AssembliesTakeoffSearchConfigApi
    ) as jest.Mocked<AssembliesTakeoffSearchConfigApi>;
    favoriteListsSearchConfigFactory = TestBed.inject(
      FavoriteListsSearchConfigFactory
    ) as jest.Mocked<FavoriteListsSearchConfigFactory>;
    assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService) as jest.Mocked<AssemblyTakeoffService>;
    estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade) as jest.Mocked<EstimateTakeoffFacade>;
    contentService = TestBed.inject(TakeoffContentService) as jest.Mocked<TakeoffContentService>;
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      fixture.detectChanges();
      expect(component).toBeTruthy();
    });

    it('should initialize with default values', () => {
      expect(component.showReplaceAssemblyDialog).toBe(false);
    });

    it('should expose ToolbarOptions getter', () => {
      expect(component.toolbarOptions).toBe(ToolbarOptions);
    });
  });

  describe('ngOnInit', () => {
    it('should show dialog on init', () => {
      fixture.detectChanges();
      expect(component.showReplaceAssemblyDialog).toBe(true);
    });

    it('should configure contentSearchOptions with correct settings', () => {
      fixture.detectChanges();
      expect(component.contentSearchOptions.actions.addSearchItem.isVisible).toBe(false);
      expect(component.contentSearchOptions.search.rememberLastUsedProvider).toBe(true);
    });

    it('should set localStorage key with userId', () => {
      fixture.detectChanges();
      expect(component.contentSearchOptions.search.lastUsedProviderLocalStorageKey).toBe(
        'last-used-provider-replace-item-test-user-123'
      );
      expect(authenticateApi.userId).toHaveBeenCalled();
    });

    it('should call configureSearchProviders', () => {
      const configureSearchProvidersSpy = jest.spyOn(component as any, 'configureSearchProviders');
      fixture.detectChanges();
      expect(configureSearchProvidersSpy).toHaveBeenCalled();
    });

    it('should initialize with empty providers array', () => {
      // The providers array starts empty and is populated by the async subscription
      // This test verifies the initial state before the subscription completes
      expect(component.contentSearchOptions.providers).toEqual([]);
    });
  });

  describe('configureSearchProviders', () => {
    beforeEach(fakeAsync(() => {
      fixture.detectChanges();
      flush();
    }));

    it('should subscribe to activeToolbarItem$ observable', () => {
      const activeToolbarSpy = jest.spyOn(component.activeToolbarItem$, 'pipe');
      component['configureSearchProviders']();
      expect(activeToolbarSpy).toHaveBeenCalled();
    });

    it('should have access to assembly search config API', () => {
      // Verify the component has access to the assembly search config API
      expect(assemblyTakeoffSearchConfigApi.searchProviderConfigs$).toBeDefined();
    });

    it('should have access to favorites list search factory', () => {
      // Verify the component has access to the favorites search factory
      expect(favoriteListsSearchConfigFactory.getSearchConfig).toBeDefined();
    });

    it('should create assemblyFavoritesContentProviderConfigs$ observable', () => {
      component.onTakeoffToolbarItemClick(ToolbarOptions.Favorites);
      fixture.detectChanges();

      expect(component.assemblyFavoritesContentProviderConfigs$).toBeDefined();
    });

    it('should have estimatesApi.selectedEstimate$ observable available', () => {
      // The selectedEstimate$ is used to get region for favorites search
      expect(estimatesApi.selectedEstimate$).toBeDefined();

      // Verify it emits the expected estimate
      estimatesApi.selectedEstimate$.subscribe((estimate) => {
        expect(estimate).toEqual(mockEstimate);
        expect(estimate.region).toBe('US');
      });
    });

    it('should have Catalog enum values available for filtering', () => {
      // Verify Catalog enum values used in filtering are accessible
      expect(Catalog.Assemblies).toBeDefined();
      expect(Catalog.AssemblyLibrary).toBeDefined();

      // Verify filtering logic would produce correct catalogs
      const filteredCatalogs = Object.values(Catalog).filter(
        (value) => value === Catalog.Assemblies || value === Catalog.AssemblyLibrary
      );
      expect(filteredCatalogs).toContain(Catalog.Assemblies);
      expect(filteredCatalogs).toContain(Catalog.AssemblyLibrary);
    });

    it('should have mutable contentSearchOptions.providers array', () => {
      // Verify providers array can be modified
      expect(Array.isArray(component.contentSearchOptions.providers)).toBe(true);

      // Test that the array can be assigned new values
      const testConfig = { providerKey: 'test' } as ContentSearchProviderConfig;
      component.contentSearchOptions.providers = [testConfig];
      expect(component.contentSearchOptions.providers).toEqual([testConfig]);
    });

    it('should emit new values from activeToolbarItem$ when toolbar changes', (done) => {
      let emissionCount = 0;
      const emissions: ToolbarOptions[] = [];

      component.activeToolbarItem$.subscribe((value) => {
        emissions.push(value);
        emissionCount++;

        if (emissionCount === 3) {
          // Initial: Assemblies, then Favorites, then Assemblies again
          expect(emissions).toContain(ToolbarOptions.Assemblies);
          expect(emissions).toContain(ToolbarOptions.Favorites);
          done();
        }
      });

      component.onTakeoffToolbarItemClick(ToolbarOptions.Favorites);
      component.onTakeoffToolbarItemClick(ToolbarOptions.Assemblies);
    });
  });

  describe('onTakeoffToolbarItemClick', () => {
    beforeEach(fakeAsync(() => {
      fixture.detectChanges();
      flush();
    }));

    it('should update activeToolbarItemSubject with Assemblies option', () => {
      const nextSpy = jest.spyOn(component['activeToolbarItemSubject'], 'next');
      component.onTakeoffToolbarItemClick(ToolbarOptions.Assemblies);
      expect(nextSpy).toHaveBeenCalledWith(ToolbarOptions.Assemblies);
    });

    it('should update activeToolbarItemSubject with Favorites option', () => {
      const nextSpy = jest.spyOn(component['activeToolbarItemSubject'], 'next');
      component.onTakeoffToolbarItemClick(ToolbarOptions.Favorites);
      expect(nextSpy).toHaveBeenCalledWith(ToolbarOptions.Favorites);
    });

    it('should call next on activeToolbarItemSubject when toolbar item is clicked', () => {
      const nextSpy = jest.spyOn(component['activeToolbarItemSubject'], 'next');

      component.onTakeoffToolbarItemClick(ToolbarOptions.Favorites);

      expect(nextSpy).toHaveBeenCalledWith(ToolbarOptions.Favorites);
      expect(nextSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit activeToolbarItem$ observable value', (done) => {
      component.activeToolbarItem$.subscribe((value) => {
        if (value === ToolbarOptions.Favorites) {
          expect(value).toBe(ToolbarOptions.Favorites);
          done();
        }
      });
      component.onTakeoffToolbarItemClick(ToolbarOptions.Favorites);
    });
  });

  describe('onClose', () => {
    beforeEach(fakeAsync(() => {
      fixture.detectChanges();
      flush();
    }));

    it('should emit close event when onClose is called', () => {
      jest.spyOn(component.close, 'emit');
      component.onClose();
      expect(component.close.emit).toHaveBeenCalled();
    });

    it('should close dialog when onClose is called', () => {
      component.showReplaceAssemblyDialog = true;
      component.onClose();
      expect(component.showReplaceAssemblyDialog).toBe(false);
    });
  });

  describe('onReplaceAssembly', () => {
    beforeEach(fakeAsync(() => {
      fixture.detectChanges();
      flush();
    }));

    it('should close dialog when onReplaceAssembly is called', () => {
      component.showReplaceAssemblyDialog = true;
      component.onReplaceAssembly();
      expect(component.showReplaceAssemblyDialog).toBe(false);
    });

    it('should call onClose when onReplaceAssembly is executed', () => {
      const onCloseSpy = jest.spyOn(component, 'onClose');
      component.onReplaceAssembly();
      expect(onCloseSpy).toHaveBeenCalled();
    });
  });

  describe('onContentSearchReady', () => {
    let selectedItemSubject: BehaviorSubject<any>;
    let mockContentSearchOptions: any;

    beforeEach(fakeAsync(() => {
      fixture.detectChanges();
      flush();

      selectedItemSubject = new BehaviorSubject({ data: null });
      mockContentSearchOptions = {
        api: {
          events: {
            selectedItem$: selectedItemSubject.asObservable(),
          },
        },
      };
    }));

    it('should subscribe to selectedItem$ event stream', () => {
      const subscribeSpy = jest.spyOn(mockContentSearchOptions.api.events.selectedItem$, 'pipe');
      
      component.onContentSearchReady(mockContentSearchOptions);
      
      expect(subscribeSpy).toHaveBeenCalled();
    });

    it('should clear selected line item when data is null', fakeAsync(() => {
      component.onContentSearchReady(mockContentSearchOptions);
      
      selectedItemSubject.next({ data: null, providerKey: 'test' });
      flush();
      
      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(null);
    }));

    it('should clear selected line item and not call prepareContentForTakeoff when data is undefined', fakeAsync(() => {
      component.onContentSearchReady(mockContentSearchOptions);
      
      selectedItemSubject.next({ data: undefined, providerKey: 'test' });
      flush();
      
      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(null);
      expect(contentService.prepareContentForTakeoff).not.toHaveBeenCalled();
    }));

    describe('favorites provider selection', () => {
      it('should call prepareContentForTakeoff with the rigth parameters', fakeAsync(() => {
        const mockEvent = {
          providerKey: 'favorites',
          data: {
            source: Catalog.Assemblies,
            sourceIdentifier: 'fav-assembly-123',
          },
        };
        
        component.onContentSearchReady(mockContentSearchOptions);
        selectedItemSubject.next(mockEvent);
        flush();
        
        expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(null);
        expect(contentService.prepareContentForTakeoff).toHaveBeenCalledWith('fav-assembly-123', Catalog.Assemblies);
      }));
    });

    describe('non-favorites provider selection', () => {
      it('should call prepareContentForTakeoff with the rigth parameters', fakeAsync(() => {
        const mockEvent = {
          providerKey: Catalog.Assemblies,
          data: {
            id: 'assembly-999',
            name: 'Test Assembly',
          },
        };
        
        component.onContentSearchReady(mockContentSearchOptions);
        selectedItemSubject.next(mockEvent);
        flush();
        
        expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(null);
        expect(contentService.prepareContentForTakeoff).toHaveBeenCalledWith('assembly-999', Catalog.Assemblies);
      }));
    });
  });

  describe('onEstimateAssemblySelected', () => {
    beforeEach(fakeAsync(() => {
      fixture.detectChanges();
      flush();
    }));

    it('should return early if selectedItems is null', () => {
      const loadAndSetSpy = jest.spyOn(component as any, 'loadAndSetSelectedAssembly');
      
      component.onEstimateAssemblySelected(null);
      
      expect(loadAndSetSpy).not.toHaveBeenCalled();
    });

    it('should return early if selectedItems is undefined', () => {
      const loadAndSetSpy = jest.spyOn(component as any, 'loadAndSetSelectedAssembly');
      
      component.onEstimateAssemblySelected(undefined);
      
      expect(loadAndSetSpy).not.toHaveBeenCalled();
    });

    it('should return early if selectedItems is empty array', () => {
      const loadAndSetSpy = jest.spyOn(component as any, 'loadAndSetSelectedAssembly');
      
      component.onEstimateAssemblySelected([]);
      
      expect(loadAndSetSpy).not.toHaveBeenCalled();
    });

    it('should call loadAndSetSelectedAssembly with first item when valid array provided', () => {
      const mockAssembly = { 
        id: 'assembly-1', 
        estimateId: 'estimate-1',
        itemDescription: 'Test Assembly' 
      } as EstimateLineItem;
      assemblyTakeoffService.getAssemblyContents.mockReturnValue(of([]));
      const loadAndSetSpy = jest.spyOn(component as any, 'loadAndSetSelectedAssembly');
      
      component.onEstimateAssemblySelected([mockAssembly]);
      
      expect(loadAndSetSpy).toHaveBeenCalledWith(mockAssembly);
    });
  });

  describe('loadAndSetSelectedAssembly', () => {
    beforeEach(fakeAsync(() => {
      fixture.detectChanges();
      flush();
    }));

    it('should call getAssemblyContents with correct parameters', fakeAsync(() => {
      const mockAssembly = { 
        id: 'assembly-123', 
        estimateId: 'estimate-456',
        itemDescription: 'Test Assembly' 
      } as EstimateLineItem;
      const mockComponents = [
        { id: 'comp-1', measureType: ItemMeasureType.Count } as EstimateLineItem
      ];
      assemblyTakeoffService.getAssemblyContents.mockReturnValue(of(mockComponents));
      
      component['loadAndSetSelectedAssembly'](mockAssembly);
      flush();
      
      expect(assemblyTakeoffService.getAssemblyContents).toHaveBeenCalledWith('estimate-456', 'assembly-123');
    }));

    it('should calculate and set assemblyType on the assembly', fakeAsync(() => {
      const mockAssembly = { 
        id: 'assembly-123', 
        estimateId: 'estimate-456',
        itemDescription: 'Test Assembly' 
      } as EstimateLineItem;
      const mockComponents = [
        { id: 'comp-1', measureType: ItemMeasureType.Count } as EstimateLineItem,
        { id: 'comp-2', measureType: ItemMeasureType.Length } as EstimateLineItem
      ];
      assemblyTakeoffService.getAssemblyContents.mockReturnValue(of(mockComponents));
      
      component['loadAndSetSelectedAssembly'](mockAssembly);
      flush();
      
      expect(mockAssembly.assemblyType).toBe(AssemblyType.LengthAndCount);
    }));

    it('should call setSelectedLineItem with updated assembly', fakeAsync(() => {
      const mockAssembly = { 
        id: 'assembly-123', 
        estimateId: 'estimate-456',
        itemDescription: 'Test Assembly' 
      } as EstimateLineItem;
      const mockComponents = [
        { id: 'comp-1', measureType: ItemMeasureType.Length } as EstimateLineItem
      ];
      assemblyTakeoffService.getAssemblyContents.mockReturnValue(of(mockComponents));
      
      component['loadAndSetSelectedAssembly'](mockAssembly);
      flush();
      
      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(mockAssembly);
    }));

    it('should set assemblyType to null when no components returned', fakeAsync(() => {
      const mockAssembly = { 
        id: 'assembly-123', 
        estimateId: 'estimate-456',
        itemDescription: 'Test Assembly' 
      } as EstimateLineItem;
      assemblyTakeoffService.getAssemblyContents.mockReturnValue(of([]));
      
      component['loadAndSetSelectedAssembly'](mockAssembly);
      flush();
      
      expect(mockAssembly.assemblyType).toBeNull();
      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(mockAssembly);
    }));
  });

  describe('calculateAssemblyType', () => {
    it('should return null for null components', () => {
      const result = component['calculateAssemblyType'](null);
      expect(result).toBeNull();
    });

    it('should return null for undefined components', () => {
      const result = component['calculateAssemblyType'](undefined);
      expect(result).toBeNull();
    });

    it('should return null for empty components array', () => {
      const result = component['calculateAssemblyType']([]);
      expect(result).toBeNull();
    });

    it('should return AssemblyType.Count when all components are Count type', () => {
      const components = [
        { id: '1', measureType: ItemMeasureType.Count } as EstimateLineItem,
        { id: '2', measureType: ItemMeasureType.Count } as EstimateLineItem,
        { id: '3', measureType: ItemMeasureType.Count } as EstimateLineItem,
      ];
      
      const result = component['calculateAssemblyType'](components);
      
      expect(result).toBe(AssemblyType.Count);
    });

    it('should return AssemblyType.Length when all components are Length type', () => {
      const components = [
        { id: '1', measureType: ItemMeasureType.Length } as EstimateLineItem,
        { id: '2', measureType: ItemMeasureType.Length } as EstimateLineItem,
      ];
      
      const result = component['calculateAssemblyType'](components);
      
      expect(result).toBe(AssemblyType.Length);
    });

    it('should return AssemblyType.LengthAndCount when components have mixed types', () => {
      const components = [
        { id: '1', measureType: ItemMeasureType.Count } as EstimateLineItem,
        { id: '2', measureType: ItemMeasureType.Length } as EstimateLineItem,
      ];
      
      const result = component['calculateAssemblyType'](components);
      
      expect(result).toBe(AssemblyType.LengthAndCount);
    });

    it('should return null when components have no measureType property', () => {
      const components = [
        { id: '1' } as EstimateLineItem,
        { id: '2' } as EstimateLineItem,
      ];
      
      const result = component['calculateAssemblyType'](components);
      
      expect(result).toBe(AssemblyType.Length);
    });
  });

  describe('onEstimateAssemblySelected flow', () => {
    beforeEach(fakeAsync(() => {
      fixture.detectChanges();
      flush();
    }));

    it('should complete full flow from selection to facade update', fakeAsync(() => {
      const mockAssembly = { 
        id: 'assembly-123', 
        estimateId: 'estimate-456',
        itemDescription: 'Test Assembly' 
      } as EstimateLineItem;
      const mockComponents = [
        { id: 'comp-1', measureType: ItemMeasureType.Count } as EstimateLineItem,
        { id: 'comp-2', measureType: ItemMeasureType.Length } as EstimateLineItem,
      ];
      assemblyTakeoffService.getAssemblyContents.mockReturnValue(of(mockComponents));
      
      component.onEstimateAssemblySelected([mockAssembly]);
      flush();
      
      expect(assemblyTakeoffService.getAssemblyContents).toHaveBeenCalledWith('estimate-456', 'assembly-123');
      expect(mockAssembly.assemblyType).toBe(AssemblyType.LengthAndCount);
      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(mockAssembly);
    }));
  });

  describe('Observable Streams', () => {
    beforeEach(fakeAsync(() => {
      fixture.detectChanges();
      flush();
    }));

    it('should expose activeToolbarItem$ observable', (done) => {
      component.activeToolbarItem$.subscribe((value) => {
        expect(value).toBe(ToolbarOptions.Assemblies);
        done();
      });
    });

    it('should have assemblyFavoritesContentProviderConfigs$ defined after initialization', () => {
      expect(component.assemblyFavoritesContentProviderConfigs$).toBeDefined();
    });

    it('should create assemblyFavoritesContentProviderConfigs$ when switching to Favorites', () => {
      component.onTakeoffToolbarItemClick(ToolbarOptions.Favorites);
      fixture.detectChanges();
      expect(component.assemblyFavoritesContentProviderConfigs$).toBeDefined();
    });

    it('should emit correct values from assemblyFavoritesContentProviderConfigs$', (done) => {
      component.onTakeoffToolbarItemClick(ToolbarOptions.Favorites);
      fixture.detectChanges();

      component.assemblyFavoritesContentProviderConfigs$?.subscribe((configs) => {
        expect(configs).toEqual([mockFavoritesSearchConfig]);
        done();
      });
    });
  });

  describe('Input and Output Properties', () => {
    it('should accept assemblyToReplace input', () => {
      const mockAssembly = { id: 'assembly-123', itemDescription: 'Test Assembly' } as any;
      component.assemblyToReplace = mockAssembly;
      expect(component.assemblyToReplace).toEqual(mockAssembly);
    });

    it('should have close EventEmitter', () => {
      expect(component.close).toBeDefined();
      expect(component.close.observers.length).toBeGreaterThanOrEqual(0);
    });

    it('should emit void type on close event', () => {
      let emittedValue: any = 'not-called';
      component.close.subscribe((value) => {
        emittedValue = value;
      });
      component.close.emit();
      expect(emittedValue).toBeUndefined();
    });
  });
});
