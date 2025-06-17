import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Catalog, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { CustomItemGridComponent } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { ContentSearchOptions, ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import {
  SliderPanelComponent,
  SliderPanelTestDoubleComponent,
} from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { DxCheckBoxComponent, DxTemplateDirective, DxTooltipComponent } from 'devextreme-angular';
import { cold } from 'jest-marbles';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of, Subject, throwError } from 'rxjs';
// import { StateService } from '../../application-services/state.service';
import { TakeoffContentService } from '../../services/takeoff-content.service';
import { TakeoffItemToReplaceGridComponent } from './../takeoff-item-to-replace-grid/takeoff-item-to-replace-grid.component';
import { TakeoffSelectedReplacementItemGridComponent } from './../takeoff-selected-replacement-item-grid/takeoff-selected-replacement-item-grid.component';
import { TakeoffReplaceItemComponent } from './takeoff-audit-trail-item-replace.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ContentProviderFactory } from '../../services/content-provider.factory';
import { Content } from '@ngneat/transloco/lib/template-handler';
import { LibraryTakeoffSearchConfigFactory } from '../../services/library-takeoff-search-config.factory';
import { FavoriteListsSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';

describe('TakeoffReplaceItemComponent', () => {
  @Component({
  template: '', selector: 'mep-content-search',
  standalone: false
})
  class mockContentSearchComponent {
    @Input() options: ContentSearchOptions = new ContentSearchOptions();
    @Output() searchReady = new EventEmitter<any>();
  }

  let component: TakeoffReplaceItemComponent;
  let fixture: ComponentFixture<TakeoffReplaceItemComponent>;
  let customItemsTakeoffFacade: CustomItemsTakeoffFacade;
  let favoriteListsSearchConfigFactory: FavoriteListsSearchConfigFactory;
  let libraryTakeoffSearchConfigFactory: LibraryTakeoffSearchConfigFactory;
  let contentProviderFactory: ContentProviderFactory;

  beforeEach(() => {
    favoriteListsSearchConfigFactory = MockService(FavoriteListsSearchConfigFactory, {
      getSearchConfig: () => EMPTY,
    });
    libraryTakeoffSearchConfigFactory = MockService(LibraryTakeoffSearchConfigFactory, <any>{
      getSearchConfigs: () => EMPTY    
    });
    // const stateServiceStub = MockService(StateService, {
    //   assemblyFavoritesContentProviderConfigs$: of([
    //     { providerKey: 'noAssemblyFavorites' } as ContentSearchProviderConfig,
    //   ]),
    //   contentProviders$: of([
    //     <ContentProvider>{
    //       providerKey: Catalog.BuildingData,
    //       contentSearchConfig: { providerKey: Catalog.BuildingData },
    //     },
    //     <ContentProvider>{
    //       providerKey: Catalog.ItemLibrary,
    //       contentSearchConfig: { providerKey: Catalog.ItemLibrary },
    //     },
    //     <ContentProvider>{
    //       providerKey: Catalog.BuildingData,
    //       contentSearchConfig: { providerKey: Catalog.BuildingData },
    //     },
    //     <ContentProvider>{
    //       providerKey: Catalog.ItemLibrary,
    //       contentSearchConfig: { providerKey: Catalog.ItemLibrary },
    //     },
    //     <ContentProvider>{ providerKey: Catalog.Assemblies, contentSearchConfig: { providerKey: Catalog.Assemblies } },
    //   ]),
    //   contentProviderConfigs$: of([{ providerKey: 'ItemLibrary' } as ContentSearchProviderConfig]),
    //   selectedDrawing$: of(<Drawing>{}),
    // });
    const estimatesApiStub = MockService(EstimatesApi, <any>{
      selectedEstimateId$: of('testSelectedEstimateId'),
      get selectedEstimate$() {
        return of(<any>{id: 'PRODUCT-AAA', name: 'name', region: 'US'})
      }
      // selectedEstimate$: of({id: 'PRODUCT-AAA', name: 'name',})
    });
    contentProviderFactory = MockService(ContentProviderFactory, {
      contentProviders$: of([
        <ContentProvider>{
          providerKey: Catalog.BuildingData,
          contentSearchConfig: { providerKey: Catalog.BuildingData },
        },
        <ContentProvider>{
          providerKey: Catalog.ItemLibrary,
          contentSearchConfig: { providerKey: Catalog.ItemLibrary },
        },
        <ContentProvider>{
          providerKey: Catalog.BuildingData,
          contentSearchConfig: { providerKey: Catalog.BuildingData },
        },
        <ContentProvider>{
          providerKey: Catalog.ItemLibrary,
          contentSearchConfig: { providerKey: Catalog.ItemLibrary },
        },
        <ContentProvider>{ providerKey: Catalog.Assemblies, contentSearchConfig: { providerKey: Catalog.Assemblies } },
      ]),
    });

    // const favoriteListsSearchConfigFactoryStub = MockService(FavoriteListsSearchConfigFactory, <any>{
    //   getSearchConfig: () => EMPTY,
    // });

    //MAYBE THIS COULD WORK
    // const favoriteListsSearchConfigFactory = TestBed.inject(FavoriteListsSearchConfigFactory);
    // jest.spyOn(favoriteListsSearchConfigFactory, 'getSearchConfig').mockReturnValue(
    //   of({
    //     providerKey: 'noAssemblyFavorites',
    //     providerName: 'Favorites'
    //   } as ContentSearchProviderConfig)
    // );

    // const libraryTakeoffSearchConfigFactory = TestBed.inject(LibraryTakeoffSearchConfigFactory);
    // jest.spyOn(libraryTakeoffSearchConfigFactory, 'getSearchConfigs').mockReturnValue(
    //   of([{
    //     providerKey: Catalog.ItemLibrary,
    //     providerName: 'Item Library'
    //   } as ContentSearchProviderConfig])
    // );
    customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade);
    customItemsTakeoffFacade.replaceItem$ = new Subject<any>();

    const estimateLineItemServiceStub: EstimateLineItemService = <any>{
      getDataSourceConfiguration() {},
      addAssemblyItem() {},
      replaceEstimateLineItem() {},
      getItemsCount() {
        return EMPTY;
      },
    };

    const estimateTakeoffFacadeStub: EstimateTakeoffFacade = <any>{
      selectedLineItem$: EMPTY,
      setSelectedLineItem() {},
      clearSelectedLineItem() {},
      replaceEstimateLineItem() {},
      isLineItemReplaced$: EMPTY,
      isLineItemError$: EMPTY,
    };

    const takeoffContentServiceStub: TakeoffContentService = <any>{
      prepareContentForTakeoff() {},
    };

    const mepToastServiceStub = MockService(MepToastService);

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
      declarations: [
        TakeoffReplaceItemComponent,
        SliderPanelTestDoubleComponent,
        MockComponent(TakeoffToolbarComponent),
        mockContentSearchComponent,
        MockComponent(CustomItemGridComponent),
        MockComponent(DxTooltipComponent),
        MockComponent(TakeoffItemToReplaceGridComponent),
        MockComponent(TakeoffSelectedReplacementItemGridComponent),
        MockComponent(DxCheckBoxComponent),
        MockDirective(DxTemplateDirective),
      ],
      providers: [
        // { provide: StateService, useFactory: () => stateServiceStub },
        { provide: EstimateLineItemService, useFactory: () => estimateLineItemServiceStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: TakeoffContentService, useFactory: () => takeoffContentServiceStub },
        { provide: MepToastService, useFactory: () => mepToastServiceStub },
        { provide: CustomItemsTakeoffFacade, useValue: customItemsTakeoffFacade },
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
        { provide: ContentProviderFactory, useFactory: () => contentProviderFactory },
        { provide: LibraryTakeoffSearchConfigFactory, useFactory: () => libraryTakeoffSearchConfigFactory },
        { provide: FavoriteListsSearchConfigFactory, useFactory: () => favoriteListsSearchConfigFactory },

      ],
    });
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
    component = fixture.componentInstance;
    component.itemToReplace = <any>{
      id: 'test',
      itemId: 'test',
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Slider Panel', () => {
    let sliderPanelComponent: SliderPanelComponent;

    beforeEach(() => {
      component.isOpen = true;
      fixture.detectChanges();

      sliderPanelComponent = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);
    });

    it('should open slider panel from bottom', () => {
      expect(sliderPanelComponent.slideDirection).toEqual('bottom');
    });

    it('should show slider panel upto 82.8% height of screen', () => {
      expect(sliderPanelComponent.panelHeight).toEqual('82.8%');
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
      jest.spyOn(component.closeReplaceItemSlider, 'emit');

      sliderPanelComponent.close.emit();

      expect(component.closeReplaceItemSlider.emit).toHaveBeenCalled();
    });
  });

  describe('clickOnOutsideOfSliderPanel', () => {
    it('should close the slider panel if user click outside of slider panel', () => {
      jest.spyOn(component.closeReplaceItemSlider, 'emit');
      component.isOpen = true;
      fixture.detectChanges();

      const assemblyItemSearchContainer = fixture.debugElement.query(By.css('.replace-item-container'))
        .nativeElement as HTMLDivElement;
      assemblyItemSearchContainer.click();

      expect(component.closeReplaceItemSlider.emit).toHaveBeenCalled();
    });

    it('should not close the slider panel if user click inside of slider panel', () => {
      jest.spyOn(component.closeReplaceItemSlider, 'emit');
      component.isOpen = true;
      fixture.detectChanges();

      const sliderPanelComponent = fixture.debugElement.query(By.directive(SliderPanelComponent)).nativeElement;
      sliderPanelComponent.click();

      expect(component.closeReplaceItemSlider.emit).not.toHaveBeenCalled();
    });
  });

  describe('Takeoff Toolbar', () => {
    let takeoffToolbarComponent: TakeoffToolbarComponent;
    let fixture: ComponentFixture<TakeoffReplaceItemComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
      component = fixture.componentInstance;
      component.itemToReplace = <any>{
        id: 'test',
        itemId: 'test',
      };
      component.isOpen = true;
      fixture.detectChanges();
      takeoffToolbarComponent = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
    });

    it('should show the favorites tab', () => {
      expect(takeoffToolbarComponent.showFavoritesTakeoff).toEqual(true);
    });

    describe('constructor', () => {
      it('should set the estimate Id', () => {
        const estimatesApi = TestBed.inject(EstimatesApi);
        estimatesApi.selectedEstimateId$ = of('1234');
        const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
        const component = fixture.componentInstance;

        fixture.detectChanges();

        expect(component.estimateId).toEqual('1234');
      });
    });

    it('should not show the audit trail tab', () => {
      expect(takeoffToolbarComponent.showAuditTrail).toEqual(false);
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

  it('should call clearSelectedLineItem on ngOnInit()', () => {
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const clearSelectionLineItemSpy = jest.spyOn(estimateTakeoffFacade, 'clearSelectedLineItem');

    const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
    fixture.detectChanges();

    expect(clearSelectionLineItemSpy).toHaveBeenCalled();
  });

  it('should call setSelectedLineItem with selected custom item and enable the replace button when a custom item is selected', () => {
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const selectedCustomItems: EstimateLineItem[] = [{ id: '1', sizeString: 'size' } as EstimateLineItem];
    estimateTakeoffFacade.selectedLineItem$ = cold('a', { a: selectedCustomItems[0] });
    estimateTakeoffFacade.setSelectedLineItem = jest.fn();

    const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
    fixture.componentInstance.isOpen = true;
    fixture.detectChanges();

    const takeoffToolbarComponent = fixture.debugElement
      .query(By.directive(TakeoffToolbarComponent))
      .injector.get(TakeoffToolbarComponent);
    takeoffToolbarComponent.activeToolbarItemChange.emit(ToolbarOptions.CustomItem);
    fixture.detectChanges();

    const customItemGridComponent = fixture.debugElement
      .query(By.directive(CustomItemGridComponent))
      .injector.get(CustomItemGridComponent);

    customItemGridComponent.selectionChanged.emit(selectedCustomItems);

    estimateTakeoffFacade.selectedLineItem$.subscribe(() => {
      const replaceItem = fixture.debugElement.query(By.css('.replace-item')).nativeElement;

      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(undefined);
      expect(replaceItem.disabled).toEqual(false);
    });
  });

  it('should call setSelectedLineItem with undefined and disable the replace button when a custom item is deselected', () => {
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const selectedCustomItems: EstimateLineItem[] = [];
    estimateTakeoffFacade.selectedLineItem$ = cold('a', { a: selectedCustomItems[0] });
    estimateTakeoffFacade.setSelectedLineItem = jest.fn();

    const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
    fixture.componentInstance.isOpen = true;
    fixture.detectChanges();

    const takeoffToolbarComponent = fixture.debugElement
      .query(By.directive(TakeoffToolbarComponent))
      .injector.get(TakeoffToolbarComponent);
    takeoffToolbarComponent.activeToolbarItemChange.emit(ToolbarOptions.CustomItem);
    fixture.detectChanges();

    const customItemGridComponent = fixture.debugElement
      .query(By.directive(CustomItemGridComponent))
      .injector.get(CustomItemGridComponent);

    customItemGridComponent.selectionChanged.emit(selectedCustomItems);

    estimateTakeoffFacade.selectedLineItem$.subscribe(() => {
      const replaceItem = fixture.debugElement.query(By.css('.replace-item')).nativeElement;

      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(undefined);
      expect(replaceItem.disabled).toEqual(true);
    });
  });

  it('should call setSelectedLineItem with null and disable the replace button when onTakeoffToolbarItemClick is called', () => {
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.setSelectedLineItem = jest.fn();

    const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
    const component = fixture.componentInstance;
    component.isOpen = true;
    fixture.detectChanges();

    const toolbarItem: any = { id: 1 };
    component.onTakeoffToolbarItemClick(toolbarItem);

    const replaceItem = fixture.debugElement.query(By.css('.replace-item')).nativeElement;

    expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(null);
    expect(replaceItem.disabled).toEqual(true);
  });

  it('should set addSearchItem.isVisible on false in constructor', () => {
    const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.contentSearchOptions.actions.addSearchItem.isVisible).toEqual(false);
  });

  it('should not add assemblies in content search options providers', () => {
    const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.contentSearchOptions.providers.find((p) => p.providerKey === Catalog.Assemblies)).toBeFalsy();
  });

  it('should use assemblyFavoritesContentProviders$ when using the Favorites tab', () => {
    const favoriteListsSearchConfigFactoryMock = TestBed.inject(FavoriteListsSearchConfigFactory);
    jest.spyOn(favoriteListsSearchConfigFactoryMock, 'getSearchConfig').mockReturnValue(
      of({ providerKey: 'noAssemblyFavorites' } as ContentSearchProviderConfig)
    );
  
    const estimatesApi = TestBed.inject(EstimatesApi); 
    jest.spyOn(estimatesApi, 'selectedEstimate$', 'get').mockReturnValue(
      of(<any>{id: 'PRODUCT-AAA', name: 'name', region: 'US'})
    );
    
    const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
    const component = fixture.componentInstance;
   
    component.assemblyFavoritesContentProviderConfigs$ = of([
      { providerKey: 'noAssemblyFavorites' } as ContentSearchProviderConfig
    ]);
    fixture.detectChanges();

    component.onTakeoffToolbarItemClick(ToolbarOptions.Favorites);

    expect(component.contentSearchOptions.providers.find((p) => p.providerKey === 'noAssemblyFavorites')).toBeTruthy();
  });

  it('should use contentProviders$ when using the Library tab', () => {
    const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.contentSearchOptions.providers.find((p) => p.providerKey === Catalog.ItemLibrary)).toBeTruthy();
  });

  describe('onContentSearchReady', () => {
    it('should disable replace item button and call setSelectedLineItem with null when a search result item is not defined', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.setSelectedLineItem = jest.fn();

      const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
      fixture.componentInstance.isOpen = true;
      const selectedItemSubject = new Subject<any>();
      const searchOptions = <any>{
        api: {
          events: {
            selectedItem$: selectedItemSubject.asObservable(),
          },
        },
      };
      fixture.detectChanges();

      fixture.componentInstance.onContentSearchReady(searchOptions);
      selectedItemSubject.next({ data: null });
      fixture.detectChanges();

      const replaceItem = fixture.debugElement.query(By.css('.replace-item')).nativeElement;

      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(null);
      expect(replaceItem.disabled).toEqual(true);
    });

    it('should call setSelectedLineItem with null when a search result item is defined', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.setSelectedLineItem = jest.fn();

      const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
      const selectedItemSubject = new Subject<any>();
      const searchOptions = <any>{
        api: {
          events: {
            selectedItem$: selectedItemSubject.asObservable(),
          },
        },
      };
      fixture.detectChanges();

      fixture.componentInstance.onContentSearchReady(searchOptions);
      selectedItemSubject.next({ data: <any>{ id: '1' } });
      fixture.detectChanges();

      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(null);
    });

    it('should set to true the showMepBusyForSelection subject when a search result item is defined', () => {
      const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
      const component = fixture.componentInstance;
      const selectedItemSubject = new Subject<any>();
      const searchOptions = <any>{
        api: {
          events: {
            selectedItem$: selectedItemSubject.asObservable(),
          },
        },
      };
      fixture.detectChanges();

      component.onContentSearchReady(searchOptions);
      selectedItemSubject.next({ data: <any>{ id: '1' } });
      fixture.detectChanges();

      const showMepBusyForSelectionEmits = [];
      component.isMepBusyShownForSelection$.subscribe((result) => showMepBusyForSelectionEmits.push(result));

      expect(showMepBusyForSelectionEmits[0]).toEqual(true);
    });

    [
      { sourceCatalog: Catalog.Assemblies },
      { sourceCatalog: Catalog.BuildingData },
      { sourceCatalog: Catalog.ItemLibrary },
      { sourceCatalog: Catalog.TopazNaElectrical },
    ].forEach((element) => {
      it('should call prepareContentForTakeoff with the selected item sourceId and provider key when a search result item is defined and the current provider key is Favorites with new UX Favorites Enabled', () => {
        const contentProviders: ContentProvider[] = [
          <any>{ providerKey: Catalog.Assemblies },
          <any>{ providerKey: Catalog.BuildingData },
          <any>{ providerKey: Catalog.ItemLibrary },
          <any>{ providerKey: Catalog.TopazNaElectrical },
        ];
        const contentProviderFactory: ContentProviderFactory = TestBed.inject(ContentProviderFactory);
        contentProviderFactory.contentProviders$ = of(contentProviders);

        const contentService: TakeoffContentService = TestBed.inject(TakeoffContentService);
        contentService.prepareContentForTakeoff = jest.fn();

        const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
        const component = fixture.componentInstance;
        const selectedItemSubject = new Subject<any>();
        const searchOptions = <any>{
          api: {
            events: {
              selectedItem$: selectedItemSubject.asObservable(),
            },
          },
        };
        fixture.detectChanges();

        component.onContentSearchReady(searchOptions);
        const sourceIdentifier = '1234';

        selectedItemSubject.next({
          data: <any>{ id: '1', sourceIdentifier, source: element.sourceCatalog },
          providerKey: 'favorites',
        });
        fixture.detectChanges();

        expect(contentService.prepareContentForTakeoff).toHaveBeenCalledWith(sourceIdentifier, element.sourceCatalog);
      });
    });

    it('should not call prepareContentForTakeoff when TopazDiscoveryUK is true and catalog is Luckins', () => {
      const contentProviders: ContentProvider[] = [
        <any>{ providerKey: Catalog.Assemblies },
        <any>{ providerKey: Catalog.BuildingData },
        <any>{ providerKey: Catalog.ItemLibrary },
        <any>{ providerKey: Catalog.TopazNaElectrical },
      ];
      const contentProviderFactory: ContentProviderFactory = TestBed.inject(ContentProviderFactory);
        contentProviderFactory.contentProviders$ = of(contentProviders);

      const contentService: TakeoffContentService = TestBed.inject(TakeoffContentService);
      contentService.prepareContentForTakeoff = jest.fn();

      const mepToastService: MepToastService = TestBed.inject(MepToastService);
      const toastServiceSpy = jest.spyOn(mepToastService, 'error');
      const transolocoService: TranslocoService = TestBed.inject(TranslocoService);
      const transolocoServiceSpy = jest.spyOn(transolocoService, 'translate');

      const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
      const component = fixture.componentInstance;
      const selectedItemSubject = new Subject<any>();
      const searchOptions = <any>{
        api: {
          events: {
            selectedItem$: selectedItemSubject.asObservable(),
          },
        },
      };
      fixture.detectChanges();

      component.onContentSearchReady(searchOptions);

      selectedItemSubject.next({
        data: <any>{ id: '1', sourceIdentifier: '1234', source: Catalog.Luckins },
        providerKey: 'favorites',
      });
      fixture.detectChanges();

      expect(contentService.prepareContentForTakeoff).not.toHaveBeenCalled();
      expect(toastServiceSpy).toHaveBeenCalled();
      expect(transolocoServiceSpy).toHaveBeenCalledWith(
        'estimateTakeoffFeature.replaceItem.replaceFavoritesLuckinsError'
      );
    });

    it('should call prepareContentForTakeoff with the selected item id and provider key when a search result item is defined and the current provider key is not Favorites', () => {
      const contentService: TakeoffContentService = TestBed.inject(TakeoffContentService);
      contentService.prepareContentForTakeoff = jest.fn();

      const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
      const component = fixture.componentInstance;
      const selectedItemSubject = new Subject<any>();
      const searchOptions = <any>{
        api: {
          events: {
            selectedItem$: selectedItemSubject.asObservable(),
          },
        },
      };
      fixture.detectChanges();

      component.onContentSearchReady(searchOptions);
      const id = '1';
      const providerKey = Catalog.BuildingData;

      selectedItemSubject.next({ data: <any>{ id: id }, providerKey: providerKey });
      fixture.detectChanges();

      expect(contentService.prepareContentForTakeoff).toHaveBeenCalledWith(id, providerKey);
    });
  });

  describe('ngOnInit', () => {
    it('should set selectedItemData', () => {
      const selectedLineItem = <any>{
        id: '345667',
        catalog: Catalog.TopazComponent,
        catalogNumber: '12345',
        discountMultiplier: 1,
        estimateId: '1',
        itemId: '1',
        itemDescription: 'Test description',
        itemType: 'itemType',
        manufacturer: 'test manufacturer',
        material: ' ',
        netPrice: 0,
        origin: Origin.Manual,
        priceTotal: 0,
        priceLaborUnit: 100,
        sizeString: 'No Size',
      };

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(selectedLineItem);
      component.ngOnInit();

      expect(component.selectedReplacementItem).toEqual(selectedLineItem);
    });

    it('should set the itemToReplace, isOpen and isReplaceOnCustomItem when the customItemFacades repalceItem emits', () => {
      const selectedLineItem = <any>{
        id: '345667',
        catalog: Catalog.TopazComponent,
        catalogNumber: '12345',
        discountMultiplier: 1,
        estimateId: '1',
        itemId: '1',
        itemDescription: 'Test description',
        itemType: 'itemType',
        manufacturer: 'test manufacturer',
        material: ' ',
        netPrice: 0,
        origin: Origin.Manual,
        priceTotal: 0,
        priceLaborUnit: 100,
        sizeString: 'No Size',
      };

      const estimateTakeoffFacade = TestBed.inject(CustomItemsTakeoffFacade);
      estimateTakeoffFacade.replaceItem$ = of(selectedLineItem);
      component.ngOnInit();

      expect(component.itemToReplace).toEqual(selectedLineItem);
      expect(component.isReplaceOnCustomItem).toEqual(true);
      expect(component.isOpen).toEqual(true);
    });

    [{ sizeString: '' }, { sizeString: null }, { sizeString: undefined }].forEach((sizeString) => {
      it('should enable replace item button when selectedLineItem$ is defined and it does not have sizes', () => {
        const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.selectedLineItem$ = of(<any>{ id: 1, sizeString: sizeString, sizes: [] });

        const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
        fixture.componentInstance.isOpen = true;
        fixture.detectChanges();

        const replaceItem = fixture.debugElement.query(By.css('.replace-item')).nativeElement;

        expect(replaceItem.disabled).toEqual(false);
      });
    });

    it('should enable replace item button when selectedLineItem$ is defined and sizeString is empty string', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(<any>{ id: 1, sizeString: '' });

      const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();

      const replaceItem = fixture.debugElement.query(By.css('.replace-item')).nativeElement;

      expect(replaceItem.disabled).toEqual(false);
    });

    it('should enable replace item button when selectedLineItem$ is defined and size is selected', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(<any>{ id: 1, sizeString: '2' });

      const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();

      const replaceItem = fixture.debugElement.query(By.css('.replace-item')).nativeElement;

      expect(replaceItem.disabled).toEqual(false);
    });

    it('should set to false the showMepBusyForSelection subject when selectedLineItem$ is defined', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(<any>{ id: 1 });

      const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const showMepBusyForSelectionEmits = [];
      component.isMepBusyShownForSelection$.subscribe((result) => showMepBusyForSelectionEmits.push(result));

      expect(showMepBusyForSelectionEmits[0]).toEqual(false);
    });

    [
      { selectedLineItem: { id: 1, sizeString: null, sizes: ['3', '2', '1'] } },
      { selectedLineItem: null },
      { selectedLineItem: undefined },
    ].forEach((selectedLineItem) => {
      it('should not enable replace item button when selectedLineItem$ is undefined', () => {
        const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.selectedLineItem$ = of(<any>selectedLineItem);

        const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
        fixture.componentInstance.isOpen = true;
        fixture.detectChanges();

        const replaceItem = fixture.debugElement.query(By.css('.replace-item')).nativeElement;

        expect(replaceItem.disabled).toEqual(true);
      });
    });

    it('should not set to false the showMepBusyForSelection subject when selectedLineItem$ is undefined', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(undefined);

      const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
      const component = fixture.componentInstance;
      const isMepBusyShownForSelection = true;
      component.isMepBusyShownForSelection$ = of(isMepBusyShownForSelection);
      fixture.detectChanges();

      const showMepBusyForSelectionEmits = [];
      component.isMepBusyShownForSelection$.subscribe((result) => showMepBusyForSelectionEmits.push(result));

      expect(showMepBusyForSelectionEmits[0]).toEqual(isMepBusyShownForSelection);
    });
  });

  describe('OnReplaceItemClicked', () => {
    it('should call replaceEstimateLineItem when replace line item', () => {
      component.itemToReplace = <any>{
        estimateId: 'testSelectedEstimateId',
        id: '123',
        itemId: '2',
        sizeString: 'x455',
      };
      const replacementItem = <any>{
        id: '100',
        catalog: Catalog.ItemLibrary,
        estimateId: 'testSelectedEstimateId',
        itemId: '1',
        itemDescription: 'Electircal description',
        itemType: 'Count',
        manufacturer: 'manufacturer',
        priceLaborUnit: 100,
        sizeString: '#469 2',
      };
      component.selectedReplacementItem = replacementItem;

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.replaceEstimateLineItem = jest.fn();
      fixture.detectChanges();

      fixture.componentInstance.onReplaceItemClicked();

      expect(estimateTakeoffFacade.replaceEstimateLineItem).toHaveBeenCalledWith(
        'testSelectedEstimateId',
        component.itemToReplace,
        component.selectedReplacementItem,
        false
      );
      expect(estimateTakeoffFacade.replaceEstimateLineItem).toHaveBeenCalledTimes(1);
    });

    it('should call replaceEstimateLineItem when replace item on custom item', () => {
      component.itemToReplace = <any>{
        id: '1234',
        itemId: '2',
        estimateId: 'testSelectedEstimateId',
        sizeString: '1',
      };
      const selectedReplacementItem = <any>{
        id: '345667',
        catalog: Catalog.TopazComponent,
        catalogNumber: '12345',
        discountMultiplier: 1,
        estimateId: 'testSelectedEstimateId',
        itemId: '1',
        itemDescription: 'Test description',
        itemType: 'itemType',
        manufacturer: 'test manufacturer',
        material: ' ',
        netPrice: 0,
        origin: Origin.Manual,
        priceTotal: 0,
        priceLaborUnit: 100,
        sizeString: 'No Size',
      };
      component.selectedReplacementItem = selectedReplacementItem;
      component.isReplaceOnCustomItem = true;

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.replaceEstimateLineItem = jest.fn();
      fixture.detectChanges();

      fixture.componentInstance.onReplaceItemClicked();

      expect(estimateTakeoffFacade.replaceEstimateLineItem).toHaveBeenCalledWith(
        'testSelectedEstimateId',
        component.itemToReplace,
        component.selectedReplacementItem,
        true
      );
      expect(estimateTakeoffFacade.replaceEstimateLineItem).toHaveBeenCalledTimes(1);
    });

    it('should emit replacementSuccess and close the panel when replace line item is successfully', () => {
      component.itemToReplace = <any>{
        id: '1234',
        itemId: '2',
      };

      component.selectedReplacementItem = <any>{
        id: '345667',
        catalog: Catalog.TopazComponent,
        catalogNumber: '12345',
        discountMultiplier: 1,
        estimateId: '1',
        itemId: '1',
        itemDescription: 'Test description',
        itemType: 'itemType',
        manufacturer: 'test manufacturer',
        material: ' ',
        netPrice: 0,
        origin: Origin.Manual,
        priceTotal: 0,
        priceLaborUnit: 100,
        sizeString: 'No Size',
      };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemReplaced$ = of(true);
      estimateTakeoffFacade.replaceEstimateLineItem = jest.fn().mockReturnValue(of({}));

      const replacementSuccessSpy = jest.spyOn(component.replacementSuccess, 'emit');
      const sliderOpenSpy = jest.spyOn(component.isOpenChange, 'emit');

      component.onReplaceItemClicked();
      fixture.detectChanges();

      expect(replacementSuccessSpy).toHaveBeenCalledTimes(1);
      expect(sliderOpenSpy).toHaveBeenCalledWith(false);
    });

    it('should NOT close replace slider when item replacement fails', () => {
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);

      component.isOpen = true;
      component.itemToReplace = <any>{
        id: '1234',
        itemId: '2',
      };
      component.selectedReplacementItem = <any>{
        id: '345667',
        catalog: Catalog.TopazComponent,
        catalogNumber: '12345',
        discountMultiplier: 1,
        estimateId: '1',
        itemId: '1',
        itemDescription: 'Test description',
        itemType: 'itemType',
        manufacturer: 'test manufacturer',
        material: ' ',
        netPrice: 0,
        origin: Origin.Manual,
        priceTotal: 0,
        priceLaborUnit: 100,
        sizeString: 'No Size',
      };

      jest.spyOn(estimateLineItemService, 'replaceEstimateLineItem').mockReturnValue(throwError('Error'));

      const errorMessage = { message: 'Server error' };
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemError$ = of(true);
      estimateTakeoffFacade.replaceEstimateLineItem = jest.fn().mockReturnValue(throwError(errorMessage));
      const sliderOpenSpy = jest.spyOn(component.isOpenChange, 'emit');

      fixture.detectChanges();
      component.onReplaceItemClicked();

      expect(sliderOpenSpy).not.toHaveBeenCalled();
      expect(component.isOpen).toBeTruthy();
    });

    it('should call getItemsCount on ngOnInit and get the count of line items except the selected one', () => {
      const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
      const component = fixture.componentInstance;

      component.itemToReplace = <any>{
        id: '1234',
        itemId: '2',
        sizeString: '1/2',
      };

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const getItemsCountSpy = jest.spyOn(estimateItemService, 'getItemsCount').mockReturnValue(of(3));
      fixture.detectChanges();

      let emittedResult = null;
      component.numberOfLineItems$.subscribe((result) => (emittedResult = result));

      expect(getItemsCountSpy).toHaveBeenCalled();
      expect(emittedResult).toEqual(2);
    });

    it('should display the checkbox when the count of line item is greater than 0', () => {
      const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;

      component.itemToReplace = <any>{
        id: '1234',
        itemId: '2',
      };

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      jest.spyOn(estimateItemService, 'getItemsCount').mockReturnValue(of(2));
      fixture.detectChanges();

      const itemCheckBox = fixture.debugElement.query(By.css('.replace-checkbox')).nativeElement;

      expect(itemCheckBox).toBeDefined();
    });

    it('should display text without the checkbox when the count of line item is greater than 0 and is replace on custom item', () => {
      const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;

      component.itemToReplace = <any>{
        id: '1234',
        itemId: '2',
      };
      component.isReplaceOnCustomItem = true;

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      jest.spyOn(estimateItemService, 'getItemsCount').mockReturnValue(of(2));
      fixture.detectChanges();

      const divCheckBox = fixture.debugElement.query(By.css('.replace-checkbox')).nativeElement;
      const checkBox = fixture.debugElement.query(By.css('#replaceCheckbox'));

      expect(divCheckBox).toBeDefined();
      expect(checkBox).toBeNull();
    });

    it('should not display the checkbox when the count of line item is 0', () => {
      const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
      const component = fixture.componentInstance;

      component.itemToReplace = <any>{
        id: '1234',
        itemId: '2',
      };

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      jest.spyOn(estimateItemService, 'getItemsCount').mockReturnValue(of(0));
      fixture.detectChanges();

      const itemCheckBox = fixture.debugElement.query(By.css('.replace-checkbox'));

      expect(itemCheckBox).toBeNull();
    });

    it('should change isAllReplaceEnabled to true when the checkbox is checked', () => {
      const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
      const component = fixture.componentInstance;

      component.itemToReplace = <any>{
        id: '1234',
        itemId: '2',
      };

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      jest.spyOn(estimateItemService, 'getItemsCount').mockReturnValue(of(3));
      fixture.detectChanges();

      const event = { value: true };
      component.onReplaceCheckboxChange(event);

      expect(component.isReplaceAllEnabled).toBe(true);
    });

    it('should change isAllReplaceEnabled to false when the checkbox is not checked', () => {
      const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
      const component = fixture.componentInstance;

      component.isReplaceAllEnabled = true;
      component.itemToReplace = <any>{
        id: '1234',
        itemId: '2',
      };

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      jest.spyOn(estimateItemService, 'getItemsCount').mockReturnValue(of(3));
      fixture.detectChanges();

      const event = { value: false };
      component.onReplaceCheckboxChange(event);

      expect(component.isReplaceAllEnabled).toBe(false);
    });
  });

  it('should set the isTooltipVisible value when setTooltipVisibility() is called', () => {
    const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.isTooltipVisible = true;

    component.setTooltipVisibility();
    fixture.detectChanges();

    expect(component.isTooltipVisible).toEqual(false);
  });

  it('should display the tooltip when selectedLineItem$ is defined, has multiple sizes and size is not selected', () => {
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.selectedLineItem$ = of(<any>{ id: 1, sizeString: null, sizes: ['3', '2', '1'] });

    const fixture = TestBed.createComponent(TakeoffReplaceItemComponent);
    const component = fixture.componentInstance;
    component.isOpen = true;
    component.isTooltipVisible = true;

    fixture.detectChanges();

    const tooltip = fixture.debugElement.query(By.directive(DxTooltipComponent))
      .componentInstance as DxTooltipComponent;

    expect(tooltip.visible).toEqual(true);
  });
});
