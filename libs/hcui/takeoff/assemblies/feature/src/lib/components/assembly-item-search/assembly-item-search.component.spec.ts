import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AssemblyItemsFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { CustomItemGridComponent } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { ContentSearchComponent } from '@hcworkspace/shared/content/unified-search/feature';
import {
  SliderPanelComponent,
  SliderPanelTestDoubleComponent,
} from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { AssemblyItemSearchComponent } from './assembly-item-search.component';

describe('AssemblyTakeoffItemSearchComponent', () => {
  beforeEach(async () => {
    const toastServiceStub = MockService(MepToastService);
    const itemsFacadeStub = MockService(AssemblyItemsFacade);

    const takeoffAssembliesFeatureStateServiceInterfaceStub = MockService(
      TakeoffAssembliesFeatureStateServiceInterface,
      {
        isFavoritesNewUXEnabled$: of(false),
      }
    );
    takeoffAssembliesFeatureStateServiceInterfaceStub.favoritesSearchProviderConfigs$ = of(<any>[
      { provideName: 'library' },
      { provideName: 'topaz' },
    ]);

    takeoffAssembliesFeatureStateServiceInterfaceStub.librarySearchProviderConfigs$ = of(<any>[
      { provideName: 'library' },
    ]);

    takeoffAssembliesFeatureStateServiceInterfaceStub.featureSaveEditedAssembly$ = of(true);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        AssemblyItemSearchComponent,
        SliderPanelTestDoubleComponent,
        MockComponent(TakeoffToolbarComponent),
        MockComponent(ContentSearchComponent),
        MockComponent(CustomItemGridComponent),
      ],
      providers: [
        {
          provide: TakeoffAssembliesFeatureStateServiceInterface,
          useFactory: () => takeoffAssembliesFeatureStateServiceInterfaceStub,
        },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        { provide: AssemblyItemsFacade, useFactory: () => itemsFacadeStub },
      ],
    })
      .overrideComponent(AssemblyItemSearchComponent, {
        set: {
          providers: [
            {
              provide: AssemblyItemsFacade,
              useFactory: () => itemsFacadeStub,
            },
          ],
        },
      })
      .compileComponents();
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

    it('should set the providers for libraryContentSearchOptions', () => {
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.libraryContentSearchOptions.providers).toEqual(<any>[{ provideName: 'library' }]);
    });

    it('should set the state of isSaveEditedAssembliesEnabled', () => {
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.isSaveEditedAssembliesEnabled).toEqual(true);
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
      spyOn(component.closeAssemblyItemSearch, 'emit');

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
      takeoffToolbarComponent.searchClicked.emit(ToolbarOptions.Search);
      fixture.detectChanges();

      expect(takeoffToolbarComponent.activeToolbarItem).toEqual(ToolbarOptions.Search);
    });

    it('should set custom item as active tab when custom item tab clicked', () => {
      takeoffToolbarComponent.addCustomItemClicked.emit(ToolbarOptions.CustomItem);
      fixture.detectChanges();

      expect(takeoffToolbarComponent.activeToolbarItem).toEqual(ToolbarOptions.CustomItem);
    });

    it('should set favorites as active tab when favorites tab clicked', () => {
      takeoffToolbarComponent.favoritesTakeoffClicked.emit(ToolbarOptions.Favorites);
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
      spyOn(component, 'onCloseAssemblyItemSearch');

      component.clickOnOutsideOfSliderPanel(<any>{ currentTarget: 1, target: 1 });

      expect(component.onCloseAssemblyItemSearch).toHaveBeenCalled();
    });

    it('should not call onCloseAssemblyItemSearch if the mouse event current target is not equal to the target', () => {
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'onCloseAssemblyItemSearch');

      component.clickOnOutsideOfSliderPanel(<any>{ currentTarget: 1, target: 2 });

      expect(component.onCloseAssemblyItemSearch).not.toHaveBeenCalled();
    });
  });

  describe('addCustomItemToAssembly', () => {
    it('should add custom item, show a succesful toast message and clear the current selected result', () => {
      const toastService = TestBed.inject(MepToastService);
      const successSpy = spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      component.selectedCustomItems.push(<any>{ itemId: 'abc' });
      const itemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(itemsFacade, 'customItemAdded');

      const mapper = TestBed.inject(AssemblyMapperService);
      spyOn(mapper, 'mapLineItemToAssemblyItem').and.returnValue({ id: '1' } as any);

      spyOn(translocoService, 'translate')
        .withArgs('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
        .and.returnValue('Successfully added item to the assembly');
      spyOn(component.shouldDeselectRow, 'next');

      component.addCustomItemToAssembly();

      expect(itemsFacade.customItemAdded).toHaveBeenCalledWith({ id: '1' } as any, false);
      expect(component.shouldDeselectRow.next).toHaveBeenCalledWith(true);
      expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
    });

    it('should add custom item, and set the edit mode to true if in edit mode', () => {
      const toastService = TestBed.inject(MepToastService);
      const successSpy = spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      component.inEditOrLinkingMode  = true;
      component.selectedCustomItems.push(<any>{ itemId: 'abc' });
      const itemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(itemsFacade, 'customItemAdded');

      const mapper = TestBed.inject(AssemblyMapperService);
      spyOn(mapper, 'mapLineItemToAssemblyItem').and.returnValue({ id: '1' } as any);

      spyOn(translocoService, 'translate')
        .withArgs('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
        .and.returnValue('Successfully added item to the assembly');
      spyOn(component.shouldDeselectRow, 'next');

      component.addCustomItemToAssembly();

      expect(itemsFacade.customItemAdded).toHaveBeenCalledWith({ id: '1' } as any, true);
      expect(component.shouldDeselectRow.next).toHaveBeenCalledWith(true);
      expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
    });
  });

  describe('onLibraryContentSearchReady', () => {
    it('should add library item to the assembly, show a succesful toast message and clear the current selected result', () => {
      const toastService = TestBed.inject(MepToastService);
      const successSpy = spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);

      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      const itemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(itemsFacade, 'libraryItemAdded');
      const contentSearchOptions = <any>{
        api: <any>{
          events: <any>{
            searchItemsAdded$: of({ data: [{ id: 'abc123' }], providerKey: 'cat' }),
          },
          clearSelectedResults() {},
        },
      };
      spyOn(translocoService, 'translate')
        .withArgs('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
        .and.returnValue('Successfully added item to the assembly');
      spyOn(contentSearchOptions.api, 'clearSelectedResults');
      component.onLibraryContentSearchReady(contentSearchOptions);

      expect(contentSearchOptions.api.clearSelectedResults).toHaveBeenCalled();
      expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
      expect(itemsFacade.libraryItemAdded).toHaveBeenCalledWith('abc123', 'cat', false);
    });

    it('should add library item to the assembly and set the edit mode to true if in edit mode', () => {
      const toastService = TestBed.inject(MepToastService);
      const successSpy = spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);

      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      component.inEditOrLinkingMode  = true;
      const itemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(itemsFacade, 'libraryItemAdded');
      const contentSearchOptions = <any>{
        api: <any>{
          events: <any>{
            searchItemsAdded$: of({ data: [{ id: 'abc123' }], providerKey: 'cat' }),
          },
          clearSelectedResults() {},
        },
      };
      spyOn(translocoService, 'translate')
        .withArgs('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
        .and.returnValue('Successfully added item to the assembly');
      spyOn(contentSearchOptions.api, 'clearSelectedResults');
      component.onLibraryContentSearchReady(contentSearchOptions);

      expect(contentSearchOptions.api.clearSelectedResults).toHaveBeenCalled();
      expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
      expect(itemsFacade.libraryItemAdded).toHaveBeenCalledWith('abc123', 'cat', true);
    });
  });

  describe('onFavoritesContentSearchReady', () => {
    it('should add favorite item to the assembly, show a succesful toast message and clear the current selected result', () => {
      const toastService = TestBed.inject(MepToastService);
      const successSpy = spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);

      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      const itemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(itemsFacade, 'favoriteItemAdded');

      const contentSearchOptions = <any>{
        api: <any>{
          events: <any>{
            searchItemsAdded$: of({ data: [{ sourceId: 'abc456', source: 'cat' }] }),
          },
          clearSelectedResults() {},
        },
      };
      spyOn(contentSearchOptions.api, 'clearSelectedResults');
      spyOn(translocoService, 'translate')
        .withArgs('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
        .and.returnValue('Successfully added item to the assembly');

      component.onFavoritesContentSearchReady(contentSearchOptions);

      expect(contentSearchOptions.api.clearSelectedResults).toHaveBeenCalled();
      expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
      expect(itemsFacade.favoriteItemAdded).toHaveBeenCalledWith('abc456', 'cat', false);
    });

    it('should add favorite item to the assembly, and set the edit mode to true if in edit mode', () => {
      const toastService = TestBed.inject(MepToastService);
      const successSpy = spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);

      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      component.inEditOrLinkingMode  = true;
      const itemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(itemsFacade, 'favoriteItemAdded');

      const contentSearchOptions = <any>{
        api: <any>{
          events: <any>{
            searchItemsAdded$: of({ data: [{ sourceId: 'abc456', source: 'cat' }] }),
          },
          clearSelectedResults() {},
        },
      };
      spyOn(contentSearchOptions.api, 'clearSelectedResults');
      spyOn(translocoService, 'translate')
        .withArgs('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
        .and.returnValue('Successfully added item to the assembly');

      component.onFavoritesContentSearchReady(contentSearchOptions);

      expect(contentSearchOptions.api.clearSelectedResults).toHaveBeenCalled();
      expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
      expect(itemsFacade.favoriteItemAdded).toHaveBeenCalledWith('abc456', 'cat', true);
    });

    it('should add favorite item to the assembly, show a succesful toast message and clear the current selected result when new UX favorites enabled', () => {
      const takeoffAssembliesFeatureStateServiceInterface = TestBed.inject(
        TakeoffAssembliesFeatureStateServiceInterface
      );
      takeoffAssembliesFeatureStateServiceInterface.isFavoritesNewUXEnabled$ = of(true);
      const toastService = TestBed.inject(MepToastService);
      const successSpy = spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      const itemsFacade = TestBed.inject(AssemblyItemsFacade);
      spyOn(itemsFacade, 'favoriteItemAdded');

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
      spyOn(contentSearchOptions.api, 'clearSelectedResults');
      spyOn(translocoService, 'translate')
        .withArgs('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
        .and.returnValue('Successfully added item to the assembly');

      component.onFavoritesContentSearchReady(contentSearchOptions);

      expect(contentSearchOptions.api.clearSelectedResults).toHaveBeenCalled();
      expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
      expect(itemsFacade.favoriteItemAdded).toHaveBeenCalledWith('abc456', 'cat', false);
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
      const unsubscribeSpy = spyOn(component.unsubscribe$, 'next');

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
      spyOn(component.closeAssemblyItemSearch, 'emit');

      sliderPanelComponent.close.emit();

      expect(component.closeAssemblyItemSearch.emit).toHaveBeenCalled();
    });
  });

  describe('clickOnOutsideOfSliderPanel', () => {
    it('should close the slider panel if user click outside of slider panel', () => {
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      fixture.detectChanges();
      spyOn(fixture.componentInstance.closeAssemblyItemSearch, 'emit');

      const assemblyItemSearchContainer = fixture.debugElement.query(By.css('.assembly-item-search-container'))
        .nativeElement as HTMLDivElement;
      assemblyItemSearchContainer.click();

      expect(fixture.componentInstance.closeAssemblyItemSearch.emit).toHaveBeenCalled();
    });

    it('should not close the slider panel if user click inside of slider panel', () => {
      const fixture = TestBed.createComponent(AssemblyItemSearchComponent);
      fixture.detectChanges();
      spyOn(fixture.componentInstance.closeAssemblyItemSearch, 'emit');

      const sliderPanelComponent = fixture.debugElement.query(By.directive(SliderPanelComponent)).nativeElement;
      sliderPanelComponent.click();

      expect(fixture.componentInstance.closeAssemblyItemSearch.emit).not.toHaveBeenCalled();
    });
  });
});
