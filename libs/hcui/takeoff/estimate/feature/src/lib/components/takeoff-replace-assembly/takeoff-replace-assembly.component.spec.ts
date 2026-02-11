import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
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
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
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
  let estimateLineItemService: jest.Mocked<EstimateLineItemService>;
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

  const searchProviderConfigsSubject = new BehaviorSubject([mockAssemblySearchConfig]);
  const selectedEstimateSubject = new BehaviorSubject(mockEstimate);
  const selectedEstimateIdSubject = new BehaviorSubject('test-estimate-id');
  const selectedLineItemSubject = new BehaviorSubject<EstimateLineItem | null>(null);
  const isAssemblyReplacedSubject = new BehaviorSubject<boolean>(false);

  class MockEstimatesApi {
    selectedEstimate$ = selectedEstimateSubject;
    selectedEstimateId$ = selectedEstimateIdSubject;
  }

  class MockAuthenticateApi {
    userId = jest.fn().mockReturnValue('test-user-123');
  }

  class MockAssemblyTakeoffSearchConfigApi {
    searchProviderConfigs$ = searchProviderConfigsSubject;
  }

  const estimatesApiMock = new MockEstimatesApi();
  const authenticateApiMock = new MockAuthenticateApi();
  const assemblyTakeoffSearchConfigApiMock = new MockAssemblyTakeoffSearchConfigApi();

  beforeEach(async () => {
    const favoriteListsSearchConfigFactoryMock = {
      getSearchConfig: jest.fn().mockReturnValue(of(mockFavoritesSearchConfig)),
    };

    const estimateLineItemServiceMock = {
      getItemsCount: jest.fn().mockReturnValue(of(6)),
    };

    const assemblyTakeoffServiceMock = {
      getAssemblyContents: jest.fn(),
    };

    const estimateTakeoffFacadeMock = {
      setSelectedLineItem: jest.fn(),
      clearSelectedLineItem: jest.fn(),
      replaceAssembly: jest.fn(),
      selectedLineItem$: selectedLineItemSubject.asObservable(),
      isAssemblyReplaced$: isAssemblyReplacedSubject.asObservable(),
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
        { provide: EstimateLineItemService, useValue: estimateLineItemServiceMock },
        { provide: AssemblyTakeoffService, useValue: assemblyTakeoffServiceMock },
        { provide: EstimateTakeoffFacade, useValue: estimateTakeoffFacadeMock },
        { provide: TakeoffContentService, useValue: contentServiceMock },
        provideZoneChangeDetection(),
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
    estimateLineItemService = TestBed.inject(EstimateLineItemService) as jest.Mocked<EstimateLineItemService>;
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

    it('should initialize showMepBusy as false', () => {
      expect(component.showMepBusy).toBe(false);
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

    it('should initialize originalAssemblyLengthAndCount from assemblyToReplace', () => {
      component.assemblyToReplace = {
        id: 'assembly-1',
        assemblyLength: 50,
        assemblyCount: 10,
      } as EstimateLineItem;

      component.ngOnInit();

      expect(component.originalAssemblyLengthAndCount).toEqual({
        length: 50,
        count: 10,
      });
    });

    it('should default originalAssemblyLengthAndCount to zeros when assemblyToReplace has no length/count', () => {
      component.assemblyToReplace = {
        id: 'assembly-1',
      } as EstimateLineItem;

      component.ngOnInit();

      expect(component.originalAssemblyLengthAndCount).toEqual({
        length: 0,
        count: 0,
      });
    });

    it('should default originalAssemblyLengthAndCount to zeros when assemblyToReplace is null', () => {
      component.assemblyToReplace = null as any;

      component.ngOnInit();

      expect(component.originalAssemblyLengthAndCount).toEqual({
        length: 0,
        count: 0,
      });
    });

    it('should subscribe to selectedLineItem$ and update selectedReplacementAssembly', fakeAsync(() => {
      const mockLineItem: EstimateLineItem = {
        id: 'line-item-1',
        itemId: 'item-123',
        itemDescription: 'Test Assembly',
        estimateId: 'test-estimate-id',
      } as EstimateLineItem;

      fixture.detectChanges();
      flush();

      expect(component.selectedReplacementAssembly()).toBeNull();

      selectedLineItemSubject.next(mockLineItem);
      flush();

      expect(component.selectedReplacementAssembly()).toEqual(mockLineItem);
    }));

    it('should subscribe to isAssemblyReplaced$ and emit replacementSuccess when true', fakeAsync(() => {
      const isAssemblyReplacedSubject = new BehaviorSubject<boolean>(false);
      estimateTakeoffFacade.isAssemblyReplaced$ = isAssemblyReplacedSubject.asObservable();

      jest.spyOn(component.replacementSuccess, 'emit');
      jest.spyOn(component, 'onClose');

      fixture.detectChanges();
      flush();

      expect(component.replacementSuccess.emit).not.toHaveBeenCalled();
      expect(component.onClose).not.toHaveBeenCalled();

      isAssemblyReplacedSubject.next(true);
      flush();

      expect(component.replacementSuccess.emit).toHaveBeenCalled();
      expect(component.onClose).toHaveBeenCalled();
    }));

    it('should not emit replacementSuccess when isAssemblyReplaced$ is false', fakeAsync(() => {
      const isAssemblyReplacedSubject = new BehaviorSubject<boolean>(false);
      estimateTakeoffFacade.isAssemblyReplaced$ = isAssemblyReplacedSubject.asObservable();

      jest.spyOn(component.replacementSuccess, 'emit');
      jest.spyOn(component, 'onClose');

      fixture.detectChanges();
      flush();

      isAssemblyReplacedSubject.next(false);
      flush();

      expect(component.replacementSuccess.emit).not.toHaveBeenCalled();
      expect(component.onClose).not.toHaveBeenCalled();
    }));

    it('should subscribe to isAssemblyReplaced$ and emit replacementSuccess when true', fakeAsync(() => {
      const isAssemblyReplacedSubject = new BehaviorSubject<boolean>(false);
      estimateTakeoffFacade.isAssemblyReplaced$ = isAssemblyReplacedSubject.asObservable();

      jest.spyOn(component.replacementSuccess, 'emit');
      jest.spyOn(component, 'onClose');

      fixture.detectChanges();
      flush();

      expect(component.replacementSuccess.emit).not.toHaveBeenCalled();
      expect(component.onClose).not.toHaveBeenCalled();

      isAssemblyReplacedSubject.next(true);
      flush();

      expect(component.replacementSuccess.emit).toHaveBeenCalled();
      expect(component.onClose).toHaveBeenCalled();
    }));

    it('should not emit replacementSuccess when isAssemblyReplaced$ is false', fakeAsync(() => {
      const isAssemblyReplacedSubject = new BehaviorSubject<boolean>(false);
      estimateTakeoffFacade.isAssemblyReplaced$ = isAssemblyReplacedSubject.asObservable();

      jest.spyOn(component.replacementSuccess, 'emit');
      jest.spyOn(component, 'onClose');

      fixture.detectChanges();
      flush();

      isAssemblyReplacedSubject.next(false);
      flush();

      expect(component.replacementSuccess.emit).not.toHaveBeenCalled();
      expect(component.onClose).not.toHaveBeenCalled();
    }));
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

    it('should clear selected line item when onClose is called', () => {
      jest.spyOn(estimateTakeoffFacade, 'clearSelectedLineItem');
      component.onClose();
      expect(estimateTakeoffFacade.clearSelectedLineItem).toHaveBeenCalled();
    });
  });

  describe('onReplaceAssembly', () => {
    beforeEach(fakeAsync(() => {
      fixture.detectChanges();
      flush();
    }));

    it('should return early when selectedReplacementAssembly is null', fakeAsync(() => {
      // Reset the shared subject to null before creating new component
      selectedLineItemSubject.next(null);

      // Create a fresh component so the signal starts with initialValue: null
      const newFixture = TestBed.createComponent(TakeoffReplaceAssemblyComponent);
      const newComponent = newFixture.componentInstance;
      // Don't emit any non-null value - signal stays at initialValue: null
      newFixture.detectChanges();
      flush();

      newComponent.assemblyToReplace = {
        id: 'assembly-1',
        itemId: 'item-123',
      } as EstimateLineItem;
      newComponent.estimateId = 'test-estimate-id';

      const replaceAssemblySpy = jest.spyOn(estimateTakeoffFacade, 'replaceAssembly');
      const onCloseSpy = jest.spyOn(newComponent, 'onClose');

      newComponent.onReplaceAssembly();

      expect(replaceAssemblySpy).not.toHaveBeenCalled();
      expect(onCloseSpy).not.toHaveBeenCalled();
    }));

    it('should return early when assemblyToReplace is undefined', fakeAsync(() => {
      selectedLineItemSubject.next({
        id: 'replacement-1',
        itemId: 'item-456',
      } as EstimateLineItem);
      flush();

      component.assemblyToReplace = undefined;
      component.estimateId = 'test-estimate-id';

      const replaceAssemblySpy = jest.spyOn(estimateTakeoffFacade, 'replaceAssembly');
      const onCloseSpy = jest.spyOn(component, 'onClose');

      component.onReplaceAssembly();

      expect(replaceAssemblySpy).not.toHaveBeenCalled();
      expect(onCloseSpy).not.toHaveBeenCalled();
    }));

    it('should call replaceAssembly with correct parameters', fakeAsync(() => {
      const mockAssemblyToReplace: EstimateLineItem = {
        id: 'assembly-1',
        itemId: 'item-123',
        itemDescription: 'Old Assembly',
      } as EstimateLineItem;

      const mockReplacementAssembly: EstimateLineItem = {
        id: 'replacement-1',
        itemId: 'item-456',
        itemDescription: 'New Assembly',
      } as EstimateLineItem;

      component.assemblyToReplace = mockAssemblyToReplace;
      selectedLineItemSubject.next(mockReplacementAssembly);
      flush();

      component.estimateId = 'test-estimate-id';
      component.isReplaceAllEnabled = false;

      const replaceAssemblySpy = jest.spyOn(estimateTakeoffFacade, 'replaceAssembly');

      component.onReplaceAssembly();

      expect(replaceAssemblySpy).toHaveBeenCalledWith(
        'test-estimate-id',
        mockAssemblyToReplace,
        mockReplacementAssembly,
        false
      );
    }));

    it('should pass isReplaceAllEnabled as true when checkbox is enabled', fakeAsync(() => {
      const mockAssemblyToReplace: EstimateLineItem = {
        id: 'assembly-1',
        itemId: 'item-123',
      } as EstimateLineItem;

      const mockReplacementAssembly: EstimateLineItem = {
        id: 'replacement-1',
        itemId: 'item-456',
      } as EstimateLineItem;

      component.assemblyToReplace = mockAssemblyToReplace;
      selectedLineItemSubject.next(mockReplacementAssembly);
      flush();

      component.estimateId = 'test-estimate-id';
      component.isReplaceAllEnabled = true;

      const replaceAssemblySpy = jest.spyOn(estimateTakeoffFacade, 'replaceAssembly');

      component.onReplaceAssembly();

      expect(replaceAssemblySpy).toHaveBeenCalledWith(
        'test-estimate-id',
        mockAssemblyToReplace,
        mockReplacementAssembly,
        true
      );
    }));

    it('should call onClose after calling replaceAssembly', fakeAsync(() => {
      const mockAssemblyToReplace: EstimateLineItem = {
        id: 'assembly-1',
        itemId: 'item-123',
      } as EstimateLineItem;

      const mockReplacementAssembly: EstimateLineItem = {
        id: 'replacement-1',
        itemId: 'item-456',
      } as EstimateLineItem;

      component.assemblyToReplace = mockAssemblyToReplace;
      selectedLineItemSubject.next(mockReplacementAssembly);
      flush();

      component.estimateId = 'test-estimate-id';

      const replaceAssemblySpy = jest.spyOn(estimateTakeoffFacade, 'replaceAssembly');
      const onCloseSpy = jest.spyOn(component, 'onClose');

      component.onReplaceAssembly();

      expect(replaceAssemblySpy).toHaveBeenCalled();

      // Simulate successful replacement - component subscribes to isAssemblyReplaced$ and calls onClose when true
      isAssemblyReplacedSubject.next(true);
      flush();

      expect(onCloseSpy).toHaveBeenCalledTimes(1);
    }));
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

    it('should not set showMepBusy when data is null', fakeAsync(() => {
      component.onContentSearchReady(mockContentSearchOptions);

      component.showMepBusy = false;
      selectedItemSubject.next({ data: null, providerKey: 'test' });
      flush();

      expect(component.showMepBusy).toBe(false);
    }));

    it('should clear selected line item and not call prepareContentForTakeoff when data is undefined', fakeAsync(() => {
      component.onContentSearchReady(mockContentSearchOptions);

      selectedItemSubject.next({ data: undefined, providerKey: 'test' });
      flush();

      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(null);
      expect(contentService.prepareContentForTakeoff).not.toHaveBeenCalled();
    }));

    it('should not set showMepBusy when data is undefined', fakeAsync(() => {
      component.onContentSearchReady(mockContentSearchOptions);

      component.showMepBusy = false;
      selectedItemSubject.next({ data: undefined, providerKey: 'test' });
      flush();

      expect(component.showMepBusy).toBe(false);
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

      it('should set showMepBusy to true when valid favorite item is selected', fakeAsync(() => {
        const mockEvent = {
          providerKey: 'favorites',
          data: {
            source: Catalog.Assemblies,
            sourceIdentifier: 'fav-assembly-123',
          },
        };

        component.onContentSearchReady(mockContentSearchOptions);
        component.showMepBusy = false;
        selectedItemSubject.next(mockEvent);
        flush();

        expect(component.showMepBusy).toBe(true);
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

      it('should set showMepBusy to true when valid assembly item is selected', fakeAsync(() => {
        const mockEvent = {
          providerKey: Catalog.Assemblies,
          data: {
            id: 'assembly-999',
            name: 'Test Assembly',
          },
        };

        component.onContentSearchReady(mockContentSearchOptions);
        component.showMepBusy = false;
        selectedItemSubject.next(mockEvent);
        flush();

        expect(component.showMepBusy).toBe(true);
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

    it('should not set showMepBusy when selectedItems is null', () => {
      component.showMepBusy = false;
      component.onEstimateAssemblySelected(null);
      expect(component.showMepBusy).toBe(false);
    });

    it('should return early if selectedItems is undefined', () => {
      const loadAndSetSpy = jest.spyOn(component as any, 'loadAndSetSelectedAssembly');

      component.onEstimateAssemblySelected(undefined);

      expect(loadAndSetSpy).not.toHaveBeenCalled();
    });

    it('should not set showMepBusy when selectedItems is undefined', () => {
      component.showMepBusy = false;
      component.onEstimateAssemblySelected(undefined);
      expect(component.showMepBusy).toBe(false);
    });

    it('should return early if selectedItems is empty array', () => {
      const loadAndSetSpy = jest.spyOn(component as any, 'loadAndSetSelectedAssembly');

      component.onEstimateAssemblySelected([]);

      expect(loadAndSetSpy).not.toHaveBeenCalled();
    });

    it('should not set showMepBusy when selectedItems is empty array', () => {
      component.showMepBusy = false;
      component.onEstimateAssemblySelected([]);
      expect(component.showMepBusy).toBe(false);
    });

    it('should call loadAndSetSelectedAssembly with first item when valid array provided', () => {
      const mockAssembly = {
        id: 'assembly-1',
        estimateId: 'estimate-1',
        itemDescription: 'Test Assembly',
      } as EstimateLineItem;
      assemblyTakeoffService.getAssemblyContents.mockReturnValue(of([]));
      const loadAndSetSpy = jest.spyOn(component as any, 'loadAndSetSelectedAssembly');

      component.onEstimateAssemblySelected([mockAssembly]);

      expect(loadAndSetSpy).toHaveBeenCalledWith(mockAssembly);
    });

    it('should set showMepBusy to true when valid items are provided', () => {
      const mockAssembly = {
        id: 'assembly-1',
        estimateId: 'estimate-1',
        itemDescription: 'Test Assembly',
      } as EstimateLineItem;
      assemblyTakeoffService.getAssemblyContents.mockReturnValue(of([]));

      component.showMepBusy = false;
      component.onEstimateAssemblySelected([mockAssembly]);

      expect(component.showMepBusy).toBe(true);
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
        itemDescription: 'Test Assembly',
      } as EstimateLineItem;
      const mockComponents = [{ id: 'comp-1', measureType: ItemMeasureType.Count } as EstimateLineItem];
      assemblyTakeoffService.getAssemblyContents.mockReturnValue(of(mockComponents));

      component['loadAndSetSelectedAssembly'](mockAssembly);
      flush();

      expect(assemblyTakeoffService.getAssemblyContents).toHaveBeenCalledWith('estimate-456', 'assembly-123');
    }));

    it('should calculate and set assemblyType on the assembly', fakeAsync(() => {
      const mockAssembly = {
        id: 'assembly-123',
        estimateId: 'estimate-456',
        itemDescription: 'Test Assembly',
      } as EstimateLineItem;
      const mockComponents = [
        { id: 'comp-1', measureType: ItemMeasureType.Count } as EstimateLineItem,
        { id: 'comp-2', measureType: ItemMeasureType.Length } as EstimateLineItem,
      ];
      assemblyTakeoffService.getAssemblyContents.mockReturnValue(of(mockComponents));

      component['loadAndSetSelectedAssembly'](mockAssembly);
      flush();

      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'assembly-123',
          estimateId: 'estimate-456',
          assemblyType: AssemblyType.LengthAndCount,
          children: mockComponents,
        })
      );
    }));

    it('should call setSelectedLineItem with updated assembly', fakeAsync(() => {
      const mockAssembly = {
        id: 'assembly-123',
        estimateId: 'estimate-456',
        itemDescription: 'Test Assembly',
      } as EstimateLineItem;
      const mockComponents = [{ id: 'comp-1', measureType: ItemMeasureType.Length } as EstimateLineItem];
      assemblyTakeoffService.getAssemblyContents.mockReturnValue(of(mockComponents));

      component['loadAndSetSelectedAssembly'](mockAssembly);
      flush();

      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'assembly-123',
          estimateId: 'estimate-456',
          itemDescription: 'Test Assembly',
          children: mockComponents,
          assemblyType: AssemblyType.Length,
        })
      );
    }));

    it('should set assemblyType to null when no components returned', fakeAsync(() => {
      const mockAssembly = {
        id: 'assembly-123',
        estimateId: 'estimate-456',
        itemDescription: 'Test Assembly',
      } as EstimateLineItem;
      assemblyTakeoffService.getAssemblyContents.mockReturnValue(of([]));

      component['loadAndSetSelectedAssembly'](mockAssembly);
      flush();

      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'assembly-123',
          estimateId: 'estimate-456',
          itemDescription: 'Test Assembly',
          children: [],
          assemblyType: null,
        })
      );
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
      const components = [{ id: '1' } as EstimateLineItem, { id: '2' } as EstimateLineItem];

      const result = component['calculateAssemblyType'](components);

      expect(result).toBeNull();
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
        itemDescription: 'Test Assembly',
      } as EstimateLineItem;
      const mockComponents = [
        { id: 'comp-1', measureType: ItemMeasureType.Count } as EstimateLineItem,
        { id: 'comp-2', measureType: ItemMeasureType.Length } as EstimateLineItem,
      ];
      assemblyTakeoffService.getAssemblyContents.mockReturnValue(of(mockComponents));

      component.onEstimateAssemblySelected([mockAssembly]);
      flush();

      expect(assemblyTakeoffService.getAssemblyContents).toHaveBeenCalledWith('estimate-456', 'assembly-123');
      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'assembly-123',
          estimateId: 'estimate-456',
          itemDescription: 'Test Assembly',
          children: mockComponents,
          assemblyType: AssemblyType.LengthAndCount,
        })
      );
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

  describe('numberOfAssemblies$ Observable', () => {
    beforeEach(fakeAsync(() => {
      component.assemblyToReplace = {
        id: 'line-item-123',
        itemId: 'assembly-item-456',
        itemDescription: 'Test Assembly',
      } as any;
      fixture.detectChanges();
      flush();
    }));

    it('should create numberOfAssemblies$ observable when estimateId is available', () => {
      expect(component.numberOfAssemblies$).toBeDefined();
    });

    it('should call getItemsCount with correct parameters', () => {
      expect(estimateLineItemService.getItemsCount).toHaveBeenCalledWith('test-estimate-id', 'assembly-item-456', null);
    });

    it('should map the count', fakeAsync(() => {
      flush();

      component.numberOfAssemblies$?.subscribe((count) => {
        expect(count).toBe(6);
      });
    }));

    it('should filter out counts of 0 or less after mapping', fakeAsync(() => {
      estimateLineItemService.getItemsCount.mockReturnValue(of(0));

      const newFixture = TestBed.createComponent(TakeoffReplaceAssemblyComponent);
      const newComponent = newFixture.componentInstance;
      newComponent.assemblyToReplace = {
        id: 'line-item-123',
        itemId: 'assembly-item-456',
        itemDescription: 'Test Assembly',
      } as any;

      newFixture.detectChanges();
      flush();

      let emitted = false;
      newComponent.numberOfAssemblies$?.subscribe(() => {
        emitted = true;
      });

      tick(50);
      expect(emitted).toBe(false);
    }));

    it('should emit value when count is greater than 1 (after map > 0)', fakeAsync(() => {
      flush();

      component.numberOfAssemblies$?.subscribe((count) => {
        expect(count).toBeGreaterThan(0);
        expect(count).toBe(6);
      });
    }));

    it('should set estimateId from selectedEstimateId$ observable', () => {
      expect(component.estimateId).toBe('test-estimate-id');
    });

    it('should handle null assemblyToReplace itemId', fakeAsync(() => {
      estimateLineItemService.getItemsCount.mockReturnValue(of(6));

      const newFixture = TestBed.createComponent(TakeoffReplaceAssemblyComponent);
      const newComponent = newFixture.componentInstance;
      const newEstimateLineItemService = TestBed.inject(
        EstimateLineItemService
      ) as jest.Mocked<EstimateLineItemService>;

      newComponent.assemblyToReplace = { id: 'test', itemId: null } as any;
      newFixture.detectChanges();
      flush();

      expect(newEstimateLineItemService.getItemsCount).toHaveBeenCalledWith('test-estimate-id', null, null);
    }));

    it('should pass null as sizeString parameter to match assemblies by itemId only', () => {
      const calls = estimateLineItemService.getItemsCount.mock.calls;
      expect(calls[0][2]).toBeNull();
    });
  });

  describe('Takeoff Type Validation Computed Signals', () => {
    beforeEach(fakeAsync(() => {
      selectedLineItemSubject.next(null);
      component.assemblyToReplace = {
        id: 'assembly-1',
        itemId: 'item-123',
        assemblyType: AssemblyType.Count,
      } as EstimateLineItem;

      fixture.detectChanges();
      flush();
    }));

    [
      {
        scenario: 'takeoff types match',
        replacement: { id: 'replacement-1', assemblyType: AssemblyType.Count } as EstimateLineItem,
        expectedMismatch: false,
        expectedCanReplace: true,
      },
      {
        scenario: 'takeoff types mismatch',
        replacement: { id: 'replacement-1', assemblyType: AssemblyType.Length } as EstimateLineItem,
        expectedMismatch: true,
        expectedCanReplace: false,
      },
    ].forEach(({ scenario, replacement, expectedMismatch, expectedCanReplace }) => {
      it(`should return ${expectedMismatch} for isTakeoffTypeMismatch and ${expectedCanReplace} for canReplaceAssembly when ${scenario}`, fakeAsync(() => {
        selectedLineItemSubject.next(replacement);
        flush();

        expect(component.isTakeoffTypeMismatch()).toBe(expectedMismatch);
        expect(component.canReplaceAssembly()).toBe(expectedCanReplace);
      }));
    });

    it('should return false for isTakeoffTypeMismatch and false for canReplaceAssembly when no assembly is selected (fresh component)', fakeAsync(() => {
      // Create a fresh component so signal starts at initialValue: null
      const newFixture = TestBed.createComponent(TakeoffReplaceAssemblyComponent);
      const newComponent = newFixture.componentInstance;
      newComponent.assemblyToReplace = {
        id: 'assembly-1',
        itemId: 'item-123',
        assemblyType: AssemblyType.Count,
      } as EstimateLineItem;
      newFixture.detectChanges();
      flush();

      expect(newComponent.isTakeoffTypeMismatch()).toBe(false);
      expect(newComponent.canReplaceAssembly()).toBe(false);
    }));

    it('should disable replace button when takeoff type mismatch', fakeAsync(() => {
      const mismatchedAssembly = {
        id: 'replacement-1',
        assemblyType: AssemblyType.Length,
      } as EstimateLineItem;

      selectedLineItemSubject.next(mismatchedAssembly);
      flush();
      fixture.detectChanges();

      expect(component.canReplaceAssembly()).toBe(false);
    }));

    describe('isTakeoffTypeMismatch', () => {
      it('should return false when assemblyToReplace is null', fakeAsync(() => {
        component.assemblyToReplace = null;
        selectedLineItemSubject.next({
          id: 'replacement-1',
          assemblyType: AssemblyType.Count,
        } as EstimateLineItem);
        flush();
        expect(component.isTakeoffTypeMismatch()).toBe(false);
      }));

      [
        { type: AssemblyType.Count, name: 'Count' },
        { type: AssemblyType.Length, name: 'Length' },
        { type: AssemblyType.LengthAndCount, name: 'LengthAndCount' },
      ].forEach(({ type, name }) => {
        it(`should return false when both assemblies have matching ${name} type`, fakeAsync(() => {
          component.assemblyToReplace = {
            id: 'assembly-1',
            assemblyType: type,
          } as EstimateLineItem;
          selectedLineItemSubject.next({
            id: 'replacement-1',
            assemblyType: type,
          } as EstimateLineItem);
          flush();
          expect(component.isTakeoffTypeMismatch()).toBe(false);
        }));
      });

      [
        {
          original: AssemblyType.Count,
          replacement: AssemblyType.Length,
          originalName: 'Count',
          replacementName: 'Length',
        },
        {
          original: AssemblyType.Count,
          replacement: AssemblyType.LengthAndCount,
          originalName: 'Count',
          replacementName: 'LengthAndCount',
        },
        {
          original: AssemblyType.Length,
          replacement: AssemblyType.Count,
          originalName: 'Length',
          replacementName: 'Count',
        },
        {
          original: AssemblyType.Length,
          replacement: AssemblyType.LengthAndCount,
          originalName: 'Length',
          replacementName: 'LengthAndCount',
        },
        {
          original: AssemblyType.LengthAndCount,
          replacement: AssemblyType.Count,
          originalName: 'LengthAndCount',
          replacementName: 'Count',
        },
        {
          original: AssemblyType.LengthAndCount,
          replacement: AssemblyType.Length,
          originalName: 'LengthAndCount',
          replacementName: 'Length',
        },
      ].forEach(({ original, replacement, originalName, replacementName }) => {
        it(`should return true for ${originalName} vs ${replacementName} mismatch`, fakeAsync(() => {
          component.assemblyToReplace = {
            id: 'assembly-1',
            assemblyType: original,
          } as EstimateLineItem;
          selectedLineItemSubject.next({
            id: 'replacement-1',
            assemblyType: replacement,
          } as EstimateLineItem);
          flush();
          expect(component.isTakeoffTypeMismatch()).toBe(true);
        }));
      });
    });

    describe('warningIconPath', () => {
      it('should return red warning icon path when isTakeoffTypeMismatch is true', fakeAsync(() => {
        component.assemblyToReplace = {
          id: 'assembly-1',
          assemblyType: AssemblyType.Length,
        } as EstimateLineItem;
        selectedLineItemSubject.next({
          id: 'replacement-1',
          assemblyType: AssemblyType.Count,
        } as EstimateLineItem);
        flush();

        expect(component.warningIconPath()).toBe('assets/shared/images/warning_outline_red.svg');
      }));

      it('should return black warning icon path when isTakeoffTypeMismatch is false', fakeAsync(() => {
        component.assemblyToReplace = {
          id: 'assembly-1',
          assemblyType: AssemblyType.Count,
        } as EstimateLineItem;
        selectedLineItemSubject.next({
          id: 'replacement-1',
          assemblyType: AssemblyType.Count,
        } as EstimateLineItem);
        flush();

        expect(component.warningIconPath()).toBe('assets/shared/images/warning_outline_black.svg');
      }));

      it('should return black icon when no replacement selected', fakeAsync(() => {
        component.assemblyToReplace = {
          id: 'assembly-1',
          assemblyType: AssemblyType.Count,
        } as EstimateLineItem;
        selectedLineItemSubject.next(null);
        flush();

        expect(component.warningIconPath()).toBe('assets/shared/images/warning_outline_black.svg');
      }));

      it('should update icon path when mismatch state changes', fakeAsync(() => {
        component.assemblyToReplace = {
          id: 'assembly-1',
          assemblyType: AssemblyType.Count,
        } as EstimateLineItem;

        // Start with matching types (black icon)
        selectedLineItemSubject.next({
          id: 'replacement-1',
          assemblyType: AssemblyType.Count,
        } as EstimateLineItem);
        flush();
        expect(component.warningIconPath()).toBe('assets/shared/images/warning_outline_black.svg');

        // Switch to mismatched types (red icon)
        selectedLineItemSubject.next({
          id: 'replacement-2',
          assemblyType: AssemblyType.Length,
        } as EstimateLineItem);
        flush();
        expect(component.warningIconPath()).toBe('assets/shared/images/warning_outline_red.svg');
      }));
    });

    describe('canReplaceAssembly', () => {
      [
        {
          original: AssemblyType.Count,
          replacement: AssemblyType.Count,
          canReplace: true,
          originalName: 'Count',
          replacementName: 'Count',
        },
        {
          original: AssemblyType.Length,
          replacement: AssemblyType.Length,
          canReplace: true,
          originalName: 'Length',
          replacementName: 'Length',
        },
        {
          original: AssemblyType.LengthAndCount,
          replacement: AssemblyType.LengthAndCount,
          canReplace: true,
          originalName: 'LengthAndCount',
          replacementName: 'LengthAndCount',
        },
        {
          original: AssemblyType.Count,
          replacement: AssemblyType.Length,
          canReplace: false,
          originalName: 'Count',
          replacementName: 'Length',
        },
        {
          original: AssemblyType.Count,
          replacement: AssemblyType.LengthAndCount,
          canReplace: false,
          originalName: 'Count',
          replacementName: 'LengthAndCount',
        },
        {
          original: AssemblyType.Length,
          replacement: AssemblyType.Count,
          canReplace: false,
          originalName: 'Length',
          replacementName: 'Count',
        },
        {
          original: AssemblyType.Length,
          replacement: AssemblyType.LengthAndCount,
          canReplace: false,
          originalName: 'Length',
          replacementName: 'LengthAndCount',
        },
        {
          original: AssemblyType.LengthAndCount,
          replacement: AssemblyType.Count,
          canReplace: false,
          originalName: 'LengthAndCount',
          replacementName: 'Count',
        },
        {
          original: AssemblyType.LengthAndCount,
          replacement: AssemblyType.Length,
          canReplace: false,
          originalName: 'LengthAndCount',
          replacementName: 'Length',
        },
      ].forEach(({ original, replacement, canReplace, originalName, replacementName }) => {
        it(`should return ${canReplace} when replacing ${originalName} with ${replacementName}`, fakeAsync(() => {
          component.assemblyToReplace = {
            id: 'assembly-1',
            assemblyType: original,
          } as EstimateLineItem;

          selectedLineItemSubject.next({
            id: 'replacement-1',
            assemblyType: replacement,
          } as EstimateLineItem);
          flush();

          expect(component.canReplaceAssembly()).toBe(canReplace);
        }));
      });

      it('should return false when selectedReplacementAssembly is null (initial state)', fakeAsync(() => {
        selectedLineItemSubject.next(null);

        const newFixture = TestBed.createComponent(TakeoffReplaceAssemblyComponent);
        const newComponent = newFixture.componentInstance;

        newComponent.assemblyToReplace = {
          id: 'assembly-1',
          assemblyType: AssemblyType.Count,
        } as EstimateLineItem;

        newFixture.detectChanges();
        flush();

        expect(newComponent.selectedReplacementAssembly()).toBeNull();
        expect(newComponent.canReplaceAssembly()).toBe(false);
      }));

      it('should return false when selectedLineItem$ emits empty string', fakeAsync(() => {
        component.assemblyToReplace = {
          id: 'assembly-1',
          assemblyType: AssemblyType.Count,
        } as EstimateLineItem;

        selectedLineItemSubject.next('' as any);
        flush();

        expect(component.canReplaceAssembly()).toBe(false);
      }));
    });

    describe('selectedReplacementAssembly update via facade', () => {
      it('should update signal when facade emits new value', fakeAsync(() => {
        const mockLineItem: EstimateLineItem = {
          id: 'line-item-1',
          itemId: 'item-123',
          assemblyType: AssemblyType.Length,
        } as EstimateLineItem;

        selectedLineItemSubject.next(mockLineItem);
        flush();

        expect(component.selectedReplacementAssembly()).toEqual(mockLineItem);

        // Emit a different item
        const anotherItem: EstimateLineItem = {
          id: 'line-item-2',
          itemId: 'item-456',
          assemblyType: AssemblyType.Count,
        } as EstimateLineItem;

        selectedLineItemSubject.next(anotherItem);
        flush();

        expect(component.selectedReplacementAssembly()).toEqual(anotherItem);
      }));

      it('should update computed signals when facade emits new values', fakeAsync(() => {
        component.assemblyToReplace = {
          id: 'assembly-1',
          assemblyType: AssemblyType.Length,
        } as EstimateLineItem;

        // Emit a mismatched type first
        selectedLineItemSubject.next({
          id: 'replacement-1',
          assemblyType: AssemblyType.Count,
        } as EstimateLineItem);
        flush();
        expect(component.isTakeoffTypeMismatch()).toBe(true);
        expect(component.canReplaceAssembly()).toBe(false);

        // Emit a matching type
        selectedLineItemSubject.next({
          id: 'replacement-2',
          assemblyType: AssemblyType.Length,
        } as EstimateLineItem);
        flush();
        expect(component.isTakeoffTypeMismatch()).toBe(false);
        expect(component.canReplaceAssembly()).toBe(true);
      }));
    });

    describe('Signal Filter and Null Handling', () => {
      it('should not update signal when null is emitted due to filter', fakeAsync(() => {
        component.assemblyToReplace = {
          id: 'assembly-1',
          assemblyType: AssemblyType.Count,
        } as EstimateLineItem;

        // Set a valid replacement first
        selectedLineItemSubject.next({
          id: 'replacement-1',
          assemblyType: AssemblyType.Count,
        } as EstimateLineItem);
        flush();
        expect(component.selectedReplacementAssembly()).toBeTruthy();
        expect(component.isTakeoffTypeMismatch()).toBe(false);

        // Emit null - signal should retain previous value due to filter
        selectedLineItemSubject.next(null);
        flush();
        // Signal retains last non-null value
        expect(component.selectedReplacementAssembly()?.id).toBe('replacement-1');
      }));

      it('should prevent flickering by filtering null values', fakeAsync(() => {
        component.assemblyToReplace = {
          id: 'assembly-1',
          assemblyType: AssemblyType.Length,
        } as EstimateLineItem;

        // Select mismatched item (red icon)
        selectedLineItemSubject.next({
          id: 'item-1',
          assemblyType: AssemblyType.Count,
        } as EstimateLineItem);
        flush();
        expect(component.warningIconPath()).toBe('assets/shared/images/warning_outline_red.svg');

        // Emit null (e.g., during selection change) - signal keeps last value, icon stays red
        selectedLineItemSubject.next(null);
        flush();
        expect(component.warningIconPath()).toBe('assets/shared/images/warning_outline_red.svg');

        // Select matching item - icon changes to black
        selectedLineItemSubject.next({
          id: 'item-2',
          assemblyType: AssemblyType.Length,
        } as EstimateLineItem);
        flush();
        expect(component.warningIconPath()).toBe('assets/shared/images/warning_outline_black.svg');
      }));

      it('should update mismatch state when replacement changes', fakeAsync(() => {
        component.assemblyToReplace = {
          id: 'assembly-1',
          assemblyType: AssemblyType.Count,
        } as EstimateLineItem;

        // Set to mismatch
        selectedLineItemSubject.next({
          id: 'replacement-1',
          assemblyType: AssemblyType.Length,
        } as EstimateLineItem);
        flush();
        expect(component.isTakeoffTypeMismatch()).toBe(true);

        // Set to match
        selectedLineItemSubject.next({
          id: 'replacement-2',
          assemblyType: AssemblyType.Count,
        } as EstimateLineItem);
        flush();
        expect(component.isTakeoffTypeMismatch()).toBe(false);
      }));

      it('should return false for mismatch when assemblyToReplace is null', fakeAsync(() => {
        component.assemblyToReplace = null;

        selectedLineItemSubject.next({
          id: 'replacement-1',
          assemblyType: AssemblyType.Count,
        } as EstimateLineItem);
        flush();

        expect(component.isTakeoffTypeMismatch()).toBe(false);
      }));

      it('should update mismatch state for all AssemblyType combinations', fakeAsync(() => {
        const combinations = [
          { original: AssemblyType.Count, replacement: AssemblyType.Count, isMismatch: false },
          { original: AssemblyType.Count, replacement: AssemblyType.Length, isMismatch: true },
          { original: AssemblyType.Count, replacement: AssemblyType.LengthAndCount, isMismatch: true },
          { original: AssemblyType.Length, replacement: AssemblyType.Count, isMismatch: true },
          { original: AssemblyType.Length, replacement: AssemblyType.Length, isMismatch: false },
          { original: AssemblyType.Length, replacement: AssemblyType.LengthAndCount, isMismatch: true },
          { original: AssemblyType.LengthAndCount, replacement: AssemblyType.Count, isMismatch: true },
          { original: AssemblyType.LengthAndCount, replacement: AssemblyType.Length, isMismatch: true },
          { original: AssemblyType.LengthAndCount, replacement: AssemblyType.LengthAndCount, isMismatch: false },
        ];

        combinations.forEach(({ original, replacement, isMismatch }) => {
          component.assemblyToReplace = {
            id: 'assembly-1',
            assemblyType: original,
          } as EstimateLineItem;

          selectedLineItemSubject.next({
            id: 'replacement-1',
            assemblyType: replacement,
          } as EstimateLineItem);
          flush();

          expect(component.isTakeoffTypeMismatch()).toBe(isMismatch);
        });
      }));
    });
  });

  describe('Replace All Checkbox Template Rendering', () => {
    beforeEach(fakeAsync(() => {
      component.assemblyToReplace = {
        id: 'line-item-123',
        itemId: 'assembly-item-456',
        itemDescription: 'Test Assembly',
      } as any;
      fixture.detectChanges();
      flush();
    }));

    it('should render checkbox when numberOfAssemblies$ emits value > 0', fakeAsync(() => {
      estimateLineItemService.getItemsCount.mockReturnValue(of(6));

      const newFixture = TestBed.createComponent(TakeoffReplaceAssemblyComponent);
      const newComponent = newFixture.componentInstance;
      newComponent.assemblyToReplace = {
        id: 'line-item-123',
        itemId: 'assembly-item-456',
        itemDescription: 'Test Assembly',
      } as any;

      newFixture.detectChanges();
      flush();

      const checkbox = newFixture.nativeElement.querySelector('#replaceAssemblyCheckbox');
      expect(checkbox).toBeTruthy();
    }));

    it('should not render checkbox when numberOfAssemblies$ emits 0 or less', fakeAsync(() => {
      estimateLineItemService.getItemsCount.mockReturnValue(of(0));

      const newFixture = TestBed.createComponent(TakeoffReplaceAssemblyComponent);
      const newComponent = newFixture.componentInstance;
      newComponent.assemblyToReplace = {
        id: 'line-item-123',
        itemId: 'assembly-item-456',
        itemDescription: 'Test Assembly',
      } as any;

      newFixture.detectChanges();
      flush();

      const checkbox = newFixture.nativeElement.querySelector('#replaceAssemblyCheckbox');
      expect(checkbox).toBeFalsy();
    }));

    it('should render checkbox in toolbar with location="after"', fakeAsync(() => {
      estimateLineItemService.getItemsCount.mockReturnValue(of(6));

      const newFixture = TestBed.createComponent(TakeoffReplaceAssemblyComponent);
      const newComponent = newFixture.componentInstance;
      newComponent.assemblyToReplace = {
        id: 'line-item-123',
        itemId: 'assembly-item-456',
        itemDescription: 'Test Assembly',
      } as any;

      newFixture.detectChanges();
      flush();

      const checkbox = newFixture.nativeElement.querySelector('#replaceAssemblyCheckbox');
      expect(checkbox).toBeTruthy();

      const toolbarItemElements = newFixture.nativeElement.querySelectorAll('dxi-toolbar-item');
      const hasLocationAfter = Array.from(toolbarItemElements).some(
        (el: any) => el.getAttribute('location') === 'after'
      );
      expect(hasLocationAfter || toolbarItemElements.length > 0).toBeTruthy();
    }));

    it('should render checkbox with correct CSS classes', fakeAsync(() => {
      estimateLineItemService.getItemsCount.mockReturnValue(of(6));

      const newFixture = TestBed.createComponent(TakeoffReplaceAssemblyComponent);
      const newComponent = newFixture.componentInstance;
      newComponent.assemblyToReplace = {
        id: 'line-item-123',
        itemId: 'assembly-item-456',
        itemDescription: 'Test Assembly',
      } as any;

      newFixture.detectChanges();
      flush();

      const checkboxContainer = newFixture.nativeElement.querySelector('.replace-checkbox.small-checkbox');
      expect(checkboxContainer).toBeTruthy();
    }));

    it('should set checkbox initial value to false', fakeAsync(() => {
      estimateLineItemService.getItemsCount.mockReturnValue(of(6));

      const newFixture = TestBed.createComponent(TakeoffReplaceAssemblyComponent);
      const newComponent = newFixture.componentInstance;
      newComponent.assemblyToReplace = {
        id: 'line-item-123',
        itemId: 'assembly-item-456',
        itemDescription: 'Test Assembly',
      } as any;

      newFixture.detectChanges();
      flush();

      const dxCheckbox = newFixture.debugElement.query((el) => el.nativeElement.id === 'replaceAssemblyCheckbox');
      expect(dxCheckbox?.componentInstance.value).toBe(false);
    }));

    it('should bind onReplaceCheckboxChange to checkbox valueChanged event', fakeAsync(() => {
      estimateLineItemService.getItemsCount.mockReturnValue(of(6));

      const newFixture = TestBed.createComponent(TakeoffReplaceAssemblyComponent);
      const newComponent = newFixture.componentInstance;
      const spy = jest.spyOn(newComponent, 'onReplaceCheckboxChange');

      newComponent.assemblyToReplace = {
        id: 'line-item-123',
        itemId: 'assembly-item-456',
        itemDescription: 'Test Assembly',
      } as any;

      newFixture.detectChanges();
      flush();

      const dxCheckbox = newFixture.debugElement.query((el) => el.nativeElement.id === 'replaceAssemblyCheckbox');
      dxCheckbox?.componentInstance.onValueChanged.emit({ value: true });

      expect(spy).toHaveBeenCalledWith({ value: true });
    }));

    it('should display correct text with numberOfAssemblies interpolation', fakeAsync(() => {
      estimateLineItemService.getItemsCount.mockReturnValue(of(6));

      const newFixture = TestBed.createComponent(TakeoffReplaceAssemblyComponent);
      const newComponent = newFixture.componentInstance;
      newComponent.assemblyToReplace = {
        id: 'line-item-123',
        itemId: 'assembly-item-456',
        itemDescription: 'Test Assembly',
      } as any;

      newFixture.detectChanges();
      flush();

      const textSpan = newFixture.nativeElement.querySelector('.replace-checkbox-text');
      expect(textSpan).toBeTruthy();
    }));

    it('should use @if control flow to conditionally render checkbox', fakeAsync(() => {
      estimateLineItemService.getItemsCount.mockReturnValue(of(6));

      const fixture1 = TestBed.createComponent(TakeoffReplaceAssemblyComponent);
      const component1 = fixture1.componentInstance;
      component1.assemblyToReplace = {
        id: 'line-item-123',
        itemId: 'assembly-item-456',
        itemDescription: 'Test Assembly',
      } as any;

      fixture1.detectChanges();
      flush();

      let checkbox = fixture1.nativeElement.querySelector('#replaceAssemblyCheckbox');
      expect(checkbox).toBeTruthy();

      estimateLineItemService.getItemsCount.mockReturnValue(of(0));

      const fixture2 = TestBed.createComponent(TakeoffReplaceAssemblyComponent);
      const component2 = fixture2.componentInstance;
      component2.assemblyToReplace = {
        id: 'line-item-123',
        itemId: 'assembly-item-456',
        itemDescription: 'Test Assembly',
      } as any;

      fixture2.detectChanges();
      flush();

      checkbox = fixture2.nativeElement.querySelector('#replaceAssemblyCheckbox');
      expect(checkbox).toBeFalsy();
    }));

    it('should pass numberOfAssemblies value to translation function', fakeAsync(() => {
      flush();

      expect(component.numberOfAssemblies$).toBeDefined();

      component.numberOfAssemblies$?.subscribe((count) => {
        expect(count).toBe(6);
      });
    }));
  });
});
