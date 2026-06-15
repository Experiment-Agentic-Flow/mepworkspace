import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { By } from '@angular/platform-browser';
import { AssemblyFacade, AssemblyItemsFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { HcuiTakeoffCustomItemsFeatureModule } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import {
  SliderPanelComponent,
  SliderPanelTestDoubleComponent,
  SharedUserInterfaceMepSliderPanelModule,
} from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { HcuiTakeoffEstimateUiModule, TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockModule, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AssemblyItemSearchComponent } from './assembly-item-search.component';
import { LibraryTakeoffSearchConfigFactoryService } from '../../services/library-takeoff-search-config-factory.service';
import { FavoriteListsSearchConfigFactoryService } from '../../services/favorite-lists-search-config-factory.service';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { NgModule, signal, provideZoneChangeDetection } from '@angular/core';
import { AssembliesTakeoffSearchConfigFactoryService } from '../../services/assemblies-takeoff-search-config-factory.service';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

@NgModule({
  imports: [CommonModule],
  declarations: [SliderPanelTestDoubleComponent],
  exports: [SliderPanelTestDoubleComponent],
})
class SliderPanelTestDoubleModule {}

describe('AssemblyTakeoffItemSearchComponent', () => {
  let libraryTakeoffSearchConfigFactoryServiceStub: LibraryTakeoffSearchConfigFactoryService;
  let favoriteListsSearchConfigFactoryServiceStub: FavoriteListsSearchConfigFactoryService;
  let assembliesTakeoffSearchConfigFactoryServiceStub: AssembliesTakeoffSearchConfigFactoryService;
  let assemblyMapperServiceStub: AssemblyMapperService;
  let itemsFacadeStub: AssemblyItemsFacade;
  let assemblyFacadeStub: AssemblyFacade;
  let authenticateApi: AuthenticateApi;

  beforeEach(async () => {
    jest.resetAllMocks();

    libraryTakeoffSearchConfigFactoryServiceStub = MockService(LibraryTakeoffSearchConfigFactoryService);
    favoriteListsSearchConfigFactoryServiceStub = MockService(FavoriteListsSearchConfigFactoryService);
    assembliesTakeoffSearchConfigFactoryServiceStub = MockService(AssembliesTakeoffSearchConfigFactoryService);
    assemblyMapperServiceStub = MockService(AssemblyMapperService);
    itemsFacadeStub = MockService(AssemblyItemsFacade);
    assemblyFacadeStub = MockService(AssemblyFacade, {
      assemblyCategory: signal(AssemblyCategory.Designation),
    });

    const toastServiceStub = MockService(MepToastService);

    libraryTakeoffSearchConfigFactoryServiceStub.librarySearchProviderConfigs$ = of(<any>[{ provideName: 'library' }]);
    favoriteListsSearchConfigFactoryServiceStub.favoritesSearchProviderConfigs$ = of(<any>[
      { provideName: 'library' },
      { provideName: 'topaz' },
    ]);
    assembliesTakeoffSearchConfigFactoryServiceStub.assembliesContentSearchProvidersConfigs$ = of(<any>[
      { provideName: 'assemblies' },
    ]);
    authenticateApi = MockService(AuthenticateApi, {
      get userId() {
        return signal('test-user-id');
      },
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        AssemblyItemSearchComponent,
      ],
      providers: [
        {
          provide: LibraryTakeoffSearchConfigFactoryService,
          useFactory: () => libraryTakeoffSearchConfigFactoryServiceStub,
        },
        {
          provide: FavoriteListsSearchConfigFactoryService,
          useFactory: () => favoriteListsSearchConfigFactoryServiceStub,
        },
        {
          provide: AssembliesTakeoffSearchConfigFactoryService,
          useFactory: () => assembliesTakeoffSearchConfigFactoryServiceStub,
        },
        { provide: AssemblyMapperService, useFactory: () => assemblyMapperServiceStub },
        { provide: AssemblyItemsFacade, useFactory: () => itemsFacadeStub },
        { provide: AssemblyFacade, useFactory: () => assemblyFacadeStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        { provide: AuthenticateApi, useValue: authenticateApi },
        provideZoneChangeDetection(),
      ],
    }).overrideComponent(AssemblyItemSearchComponent, {
      remove: {
        imports: [
          SharedUserInterfaceMepSliderPanelModule,
          SharedContentUnifiedSearchFeatureModule,
          HcuiTakeoffEstimateUiModule,
          HcuiTakeoffCustomItemsFeatureModule,
        ],
      },
      add: {
        imports: [
          SliderPanelTestDoubleModule,
          MockModule(SharedContentUnifiedSearchFeatureModule),
          MockModule(HcuiTakeoffEstimateUiModule),
          MockModule(HcuiTakeoffCustomItemsFeatureModule),
        ],
      },
    });

    TestBed.overrideProvider(AssemblyItemsFacade, {
      useFactory: () => itemsFacadeStub,
    });
    TestBed.overrideProvider(AssemblyFacade, {
      useFactory: () => assemblyFacadeStub,
    });
    TestBed.overrideProvider(AssemblyMapperService, {
      useFactory: () => assemblyMapperServiceStub,
    });

    await TestBed.compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set the translated text for the add button', () => {
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.libraryContentSearchOptions.actions.addSearchItem.text).toEqual(
        'assembliesTakeoffFeature.assemblyItemSearch.add'
      );
    });

    it('should set the providers and search config for libraryContentSearchOptions', () => {
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.libraryContentSearchOptions.providers).toEqual(<any>[{ provideName: 'library' }]);
      expect(component.libraryContentSearchOptions.search.rememberLastUsedProvider).toBeTruthy();
      expect(component.libraryContentSearchOptions.search.lastUsedProviderLocalStorageKey).toEqual(
        'last-used-provider-assemblyitems-library-test-user-id'
      );
    });

    it('should set the providers for libraryContentSearchOptions', () => {
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.libraryContentSearchOptions.providers).toEqual(<any>[{ provideName: 'library' }]);
    });
  });

  describe('onCloseAssemblyItemSearch', () => {
    it('should emit closeAssemblyItemSearch', () => {
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component.closeAssemblyItemSearch, 'emit').mockImplementation();

      component.onCloseAssemblyItemSearch();

      expect(component.closeAssemblyItemSearch.emit).toHaveBeenCalled();
    });
  });

  describe('Takeoff Toolbar', () => {
    let takeoffToolbarComponent: TakeoffToolbarComponent;
    let fixture: ComponentFixture<AssemblyItemSearchComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      fixture.detectChanges();
      takeoffToolbarComponent = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
    });

    it('should not show the favorites tab', () => {
      expect(takeoffToolbarComponent.showFavoritesTakeoff).toBeFalsy();
    });

    it('should not show the audit trail tab', () => {
      expect(takeoffToolbarComponent.showAuditTrail).toBeFalsy();
    });

    it('should set the library search as default active tab', () => {
      expect(takeoffToolbarComponent.activeToolbarItem).toEqual(ToolbarOptions.Search);
    });

    it('should set library search as active tab when library search tab clicked', () => {
      takeoffToolbarComponent.activeToolbarItemChange.emit(ToolbarOptions.Search);
      fixture.detectChanges();

      expect(takeoffToolbarComponent.activeToolbarItem).toEqual(ToolbarOptions.Search);
    });

    it('should set custom item as active tab when custom item tab clicked', () => {
      takeoffToolbarComponent.activeToolbarItemChange.emit(ToolbarOptions.CustomItem);
      fixture.detectChanges();

      expect(takeoffToolbarComponent.activeToolbarItem).toEqual(ToolbarOptions.CustomItem);
    });

    it('should set favorites as active tab when favorites tab clicked', () => {
      takeoffToolbarComponent.activeToolbarItemChange.emit(ToolbarOptions.Favorites);
      fixture.detectChanges();

      expect(takeoffToolbarComponent.activeToolbarItem).toEqual(ToolbarOptions.Favorites);
    });
  });

  describe('onTakeoffToolbarItemClick', () => {
    it('should emit the current toolbar option and clear the selected custom items', () => {
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      component.selectedCustomItems = [<any>{ id: '1234' }];

      const emits = [];
      component.activeToolbarItem$.subscribe((option) => emits.push(option));

      component.onTakeoffToolbarItemClick(ToolbarOptions.Favorites);

      expect(emits[1]).toEqual(ToolbarOptions.Favorites);
      expect(component.selectedCustomItems.length).toEqual(0);
    });
  });

  describe('clickOnOutsideOfSliderPanel', () => {
    it('should call onCloseAssemblyItemSearch if the mouse event current target is equal to the target', () => {
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component, 'onCloseAssemblyItemSearch').mockImplementation();

      component.clickOnOutsideOfSliderPanel(<any>{ currentTarget: 1, target: 1 });

      expect(component.onCloseAssemblyItemSearch).toHaveBeenCalled();
    });

    it('should not call onCloseAssemblyItemSearch if the mouse event current target is not equal to the target', () => {
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component, 'onCloseAssemblyItemSearch').mockImplementation();

      component.clickOnOutsideOfSliderPanel(<any>{ currentTarget: 1, target: 2 });

      expect(component.onCloseAssemblyItemSearch).not.toHaveBeenCalled();
    });
  });

  describe('addCustomItemToAssembly', () => {
    it('should add custom item, show a successful toast message and clear the current selected result', () => {
      const toastService = TestBed.inject(MepToastService);
      const successSpy = jest.spyOn(toastService, 'success').mockImplementation();
      const translocoService = TestBed.inject(TranslocoService);
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      component.selectedCustomItems.push(<any>{ itemId: 'abc' });
      const itemsFacade = TestBed.inject(AssemblyItemsFacade);
      jest.spyOn(itemsFacade, 'customItemAdded').mockImplementation();

      const mapper = TestBed.inject(AssemblyMapperService);
      mapper.mapCustomLineItemToAssemblyItem = jest.fn().mockReturnValue({ id: '1' } as any);

      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === 'assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
          return 'Successfully added item to the assembly';
      });

      jest.spyOn(component.shouldDeselectRow, 'next').mockImplementation();

      component.addCustomItemToAssembly();

      expect(itemsFacade.customItemAdded).toHaveBeenCalledWith({ id: '1' } as any);
      expect(component.shouldDeselectRow.next).toHaveBeenCalledWith(true);
      expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
    });

    it('should add custom item', () => {
      const toastService = TestBed.inject(MepToastService);
      const successSpy = jest.spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      component.selectedCustomItems.push(<any>{ itemId: 'abc' });
      const itemsFacade = TestBed.inject(AssemblyItemsFacade);
      jest.spyOn(itemsFacade, 'customItemAdded').mockImplementation();

      const mapper = TestBed.inject(AssemblyMapperService);
      mapper.mapCustomLineItemToAssemblyItem = jest.fn().mockReturnValue({ id: '1' } as any);

      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === 'assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess') {
          return 'Successfully added item to the assembly';
        }
      });

      jest.spyOn(component.shouldDeselectRow, 'next').mockImplementation();

      component.addCustomItemToAssembly();

      expect(itemsFacade.customItemAdded).toHaveBeenCalledWith({ id: '1' } as any);
      expect(component.shouldDeselectRow.next).toHaveBeenCalledWith(true);
      expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
    });
  });

  describe('onLibraryContentSearchReady', () => {
    it('should add library item to the assembly, show a successful toast message and clear the current selected result', () => {
      const toastService = TestBed.inject(MepToastService);
      const successSpy = jest.spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);

      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      const itemsFacade = TestBed.inject(AssemblyItemsFacade);
      jest.spyOn(itemsFacade, 'libraryItemAdded').mockImplementation();
      const contentSearchOptions = <any>{
        api: <any>{
          events: <any>{
            searchItemsAdded$: of({ data: [{ id: 'abc123' }], providerKey: 'cat' }),
          },
          clearSelectedResults() {},
        },
      };
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === 'assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess') {
          return 'Successfully added item to the assembly';
        }
      });

      jest.spyOn(contentSearchOptions.api, 'clearSelectedResults').mockImplementation();
      component.onLibraryContentSearchReady(contentSearchOptions);

      expect(contentSearchOptions.api.clearSelectedResults).toHaveBeenCalled();
      expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
      expect(itemsFacade.libraryItemAdded).toHaveBeenCalledWith('abc123', 'cat');
    });

    it('should add library item to the assembly', () => {
      const toastService = TestBed.inject(MepToastService);
      const successSpy = jest.spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);

      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      const itemsFacade = TestBed.inject(AssemblyItemsFacade);
      jest.spyOn(itemsFacade, 'libraryItemAdded').mockImplementation();
      const contentSearchOptions = <any>{
        api: <any>{
          events: <any>{
            searchItemsAdded$: of({ data: [{ id: 'abc123' }], providerKey: 'cat' }),
          },
          clearSelectedResults() {},
        },
      };
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === 'assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess') {
          return 'Successfully added item to the assembly';
        }
      });

      jest.spyOn(contentSearchOptions.api, 'clearSelectedResults').mockImplementation();
      component.onLibraryContentSearchReady(contentSearchOptions);

      expect(contentSearchOptions.api.clearSelectedResults).toHaveBeenCalled();
      expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
      expect(itemsFacade.libraryItemAdded).toHaveBeenCalledWith('abc123', 'cat');
    });
  });

  describe('onFavoritesContentSearchReady', () => {
    it('should add favorite item to the assembly, show a successful toast message and clear the current selected result', () => {
      const toastService = TestBed.inject(MepToastService);
      const successSpy = jest.spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      const itemsFacade = TestBed.inject(AssemblyItemsFacade);
      jest.spyOn(itemsFacade, 'favoriteItemAdded').mockImplementation();

      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const contentSearchOptions = <any>{
        api: <any>{
          events: <any>{
            searchItemsAdded$: of({ data: [{ sourceIdentifier: 'abc456', source: 'cat' }] }),
          },
          clearSelectedResults() {},
        },
      };
      jest.spyOn(contentSearchOptions.api, 'clearSelectedResults').mockImplementation();
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === 'assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess') {
          return 'Successfully added item to the assembly';
        }
      });

      component.onFavoritesContentSearchReady(contentSearchOptions);

      expect(contentSearchOptions.api.clearSelectedResults).toHaveBeenCalled();
      expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
      expect(itemsFacade.favoriteItemAdded).toHaveBeenCalledWith('abc456', 'cat');
    });
  });

  describe('onCustomItemSelectionChanged', () => {
    it('should set the selectedCustomItems', () => {
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      component.selectedCustomItems = null;

      component.onCustomItemSelectionChanged(<any>['test', 'test2']);

      expect(component.selectedCustomItems).toEqual(<any>['test', 'test2']);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe observables', () => {
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      const unsubscribeSpy = jest.spyOn(component.unsubscribe$, 'next');

      fixture.detectChanges();

      component.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });

  describe('Slider Panel', () => {
    let sliderPanelComponent: SliderPanelComponent;
    let fixture: ComponentFixture<AssemblyItemSearchComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      fixture.detectChanges();
      sliderPanelComponent = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);
    });

    it('should open slider panel from bottom', () => {
      expect(sliderPanelComponent.slideDirection).toEqual('bottom');
    });

    it('should show slider panel upto 70% height of screen', () => {
      expect(sliderPanelComponent.panelHeight).toEqual('70%');
    });

    it('should show slider panel upto 100% width of screen', () => {
      expect(sliderPanelComponent.panelWidth).toEqual('100%');
    });

    it('should slider panel show the close button', () => {
      expect(sliderPanelComponent.showCloseBtn).toBeTruthy();
    });

    it('should not hide the slider panel header', () => {
      expect(sliderPanelComponent.isHeaderHidden).toBeFalsy();
    });

    it("should close slider panel when slider panel's close icon clicked", () => {
      const component = fixture.componentInstance;
      jest.spyOn(component.closeAssemblyItemSearch, 'emit').mockImplementation();

      sliderPanelComponent.close.emit();

      expect(component.closeAssemblyItemSearch.emit).toHaveBeenCalled();
    });
  });

  describe('clickOnOutsideOfSliderPanel', () => {
    it('should close the slider panel if user click outside of slider panel', () => {
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      fixture.detectChanges();
      jest.spyOn(fixture.componentInstance.closeAssemblyItemSearch, 'emit').mockImplementation();

      const assemblyItemSearchContainer = fixture.debugElement.query(By.css('.assembly-item-search-container'))
        .nativeElement as HTMLDivElement;
      assemblyItemSearchContainer.click();

      expect(fixture.componentInstance.closeAssemblyItemSearch.emit).toHaveBeenCalled();
    });

    it('should not close the slider panel if user click inside of slider panel', () => {
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      fixture.detectChanges();
      jest.spyOn(fixture.componentInstance.closeAssemblyItemSearch, 'emit').mockImplementation();

      const sliderPanelComponent = fixture.debugElement.query(By.directive(SliderPanelComponent)).nativeElement;
      sliderPanelComponent.click();

      expect(fixture.componentInstance.closeAssemblyItemSearch.emit).not.toHaveBeenCalled();
    });
  });

  describe('onAssembliesContentSearchReady', () => {
    it.each([
      AssemblyCategory.SpecializedBase,
      AssemblyCategory.SpecializedAccessories,
      AssemblyCategory.SpecializedWiring,
    ])('should return true for isSpecializedTakeoff when assembly category is %s', (category) => {
      assemblyFacadeStub.assemblyCategory = signal(category);

      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      const contentSearchOptions = <any>{
        api: <any>{
          events: <any>{
            searchItemsAdded$: EMPTY,
          },
        },
      };

      component.onAssembliesContentSearchReady(contentSearchOptions);

      expect(component.isSpecializedTakeoff()).toBeTruthy();
      expect(component.assembliesContentSearchOptions.providers).toBeDefined();
    });

    it('should add assembly child items to the assembly, show a successful toast message and clear the current selected result', () => {
      const toastService = TestBed.inject(MepToastService);
      const successSpy = jest.spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      const itemsFacade = TestBed.inject(AssemblyItemsFacade);
      jest.spyOn(itemsFacade, 'assemblyAdded').mockImplementation();

      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const contentSearchOptions = <any>{
        api: <any>{
          events: <any>{
            searchItemsAdded$: of({ data: [{ id: 'abc456', source: 'cat' }], providerKey: 'key' }),
          },
          clearSelectedResults() {},
        },
      };
      jest.spyOn(contentSearchOptions.api, 'clearSelectedResults').mockImplementation();
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === 'assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess') {
          return 'Successfully added item to the assembly';
        }
      });

      component.onAssembliesContentSearchReady(contentSearchOptions);

      expect(contentSearchOptions.api.clearSelectedResults).toHaveBeenCalled();
      expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
      expect(itemsFacade.assemblyAdded).toHaveBeenCalledWith('abc456', 'key');
    });
  });
});
