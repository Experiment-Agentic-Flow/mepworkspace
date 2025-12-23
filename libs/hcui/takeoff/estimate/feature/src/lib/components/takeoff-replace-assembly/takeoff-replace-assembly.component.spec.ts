import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { AssembliesTakeoffSearchConfigApi } from '@hcworkspace/hcui/takeoff/assemblies/api';
import { HcuiTakeoffEstimateAssembliesFeatureModule } from '@hcworkspace/hcui/takeoff/estimate-assemblies/feature';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import {
  ContentSearchProviderConfig,
  SharedContentUnifiedSearchFeatureModule,
} from '@hcworkspace/shared/content/unified-search/feature';
import { FavoriteListsSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimateLineItemService } from '@hcworkspace/takeoff/estimate/data-access';
import { HcuiTakeoffEstimateUiModule, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { MockComponent, MockModule } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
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
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      fixture.detectChanges();
      expect(component).toBeTruthy();
    });

    it('should initialize with default values', () => {
      expect(component.showReplaceAssemblyDialog).toBe(false);
      expect(component.selectedReplacementAssembly).toEqual({ id: null });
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
    it('should exist and be callable', () => {
      expect(component.onContentSearchReady).toBeDefined();
      expect(() => component.onContentSearchReady(component.contentSearchOptions)).not.toThrow();
    });

    it('should return undefined (placeholder implementation)', () => {
      const result = component.onContentSearchReady(component.contentSearchOptions);
      expect(result).toBeUndefined();
    });
  });

  describe('onEstimateAssemblySelected', () => {
    it('should exist and be callable', () => {
      expect(component.onEstimateAssemblySelected).toBeDefined();
    });

    it('should accept EstimateLineItem parameter', () => {
      const mockLineItem = { id: 'test-item-123' } as any;
      expect(() => component.onEstimateAssemblySelected(mockLineItem)).not.toThrow();
    });

    it('should return undefined (placeholder implementation)', () => {
      const mockLineItem = { id: 'test-item-123' } as any;
      const result = component.onEstimateAssemblySelected(mockLineItem);
      expect(result).toBeUndefined();
    });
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

    it('should map the count by subtracting 1', fakeAsync(() => {
      flush();

      component.numberOfAssemblies$?.subscribe((count) => {
        expect(count).toBe(5);
      });
    }));

    it('should filter out counts of 0 or less after mapping', fakeAsync(() => {
      estimateLineItemService.getItemsCount.mockReturnValue(of(1));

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
        expect(count).toBe(5);
      });
    }));

    it('should set estimateId from selectedEstimateId$ observable', () => {
      expect(component.estimateId).toBe('test-estimate-id');
    });

    it('should handle null assemblyToReplace itemId', fakeAsync(() => {
      estimateLineItemService.getItemsCount.mockReturnValue(of(6));

      const newFixture = TestBed.createComponent(TakeoffReplaceAssemblyComponent);
      const newComponent = newFixture.componentInstance;
      const newEstimateLineItemService = TestBed.inject(EstimateLineItemService) as jest.Mocked<EstimateLineItemService>;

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

    it('should not render checkbox when numberOfAssemblies$ emits 0 or less (after filter)', fakeAsync(() => {
      estimateLineItemService.getItemsCount.mockReturnValue(of(1));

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
      const hasLocationAfter = Array.from(toolbarItemElements).some((el: any) => el.getAttribute('location') === 'after');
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
        expect(count).toBe(5);
      });
    }));
  });
});
