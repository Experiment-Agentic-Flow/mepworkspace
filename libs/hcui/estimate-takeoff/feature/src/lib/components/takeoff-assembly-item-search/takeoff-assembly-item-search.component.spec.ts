import { ChangeDetectionStrategy, Component, ContentChildren, forwardRef, QueryList, TemplateRef } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { ContentSearchComponent, ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { TakeoffAssemblyItemSearchComponent } from './takeoff-assembly-item-search.component';
import { StateService } from '../../application-services/state.service';
import { Catalog, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { of, EMPTY, Subject, throwError } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { By } from '@angular/platform-browser';
import {
  EstimateLineItemService,
  EstimateTakeoffFacade,
  FilterOptions,
  RequestOptions,
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { EstimateLineItemCreationConfig } from '@hcworkspace/hcui/estimate-takeoff/model';
import DataSource from 'devextreme/data/data_source';
import { CustomItemGridComponent } from '../custom-item-grid/custom-item-grid.component';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { Guid } from 'guid-typescript';

@Component({
  selector: 'mep-slider-panel',
  template: ` <ng-container>
    <ng-template
      *ngFor="let contentTemplateRef of contentTemplateRefs.toArray()"
      [ngTemplateOutlet]="contentTemplateRef"
    ></ng-template>
  </ng-container>`,
  providers: [{ provide: SliderPanelComponent, useExisting: forwardRef(() => SliderPanelMockComponent) }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SliderPanelMockComponent extends MockComponent(SliderPanelComponent) {
  @ContentChildren(TemplateRef) contentTemplateRefs: QueryList<TemplateRef<any>>;
}

describe('TakeoffAssemblyItemSearchComponent', () => {
  beforeEach(waitForAsync(() => {
    const stateServiceStub = MockService(StateService, {
      assemblyFavoritesContentProviders$: of([
        <ContentProvider>{ providerKey: 'favorites', contentSearchConfig: { providerKey: 'favorites' } },
      ]),
      contentProviders$: of([
        <ContentProvider>{ providerKey: 'building-data', contentSearchConfig: { providerKey: 'favorites' } },
        <ContentProvider>{ providerKey: 'item-library', contentSearchConfig: { providerKey: 'item-library' } },
        <ContentProvider>{ providerKey: 'assemblies', contentSearchConfig: { providerKey: 'assemblies' } },
      ]),
      selectedEstimateId$: EMPTY,
      accessToken$: EMPTY,
      selectedDrawing$: of(<Drawing>{}),
      splitPriceAndLaborUnitEnabled$: of(false),
    });
    const estimateTakeoffFacadeStub = <any>{
      addAssemblyItem() {},
    };
    const estimateLineItemServiceStub: EstimateLineItemService = <any>{
      getDataSourceConfiguration() {},
      addAssemblyItem() {},
      getContentItemDetails() {},
    };
    const toastServiceStub: ToastService = <any>{
      success(): any {},
      error(message: string) {},
    };
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        TakeoffAssemblyItemSearchComponent,
        SliderPanelMockComponent,
        MockComponent(TakeoffToolbarComponent),
        MockComponent(ContentSearchComponent),
        MockComponent(CustomItemGridComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: EstimateLineItemService, useFactory: () => estimateLineItemServiceStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('ngOnDestroy: should set isAlive to false ', () => {
    const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
    const component = fixture.componentInstance;
    component.isAlive = true;
    component.ngOnDestroy();

    expect(component.isAlive).toEqual(false);
  });

  describe('Slider Panel', () => {
    let sliderPanelComponent: SliderPanelComponent;
    let fixture: ComponentFixture<TakeoffAssemblyItemSearchComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();
      sliderPanelComponent = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);
    });

    it('should open slider panel from bottom', () => {
      expect(sliderPanelComponent.slideDirection).toEqual('bottom');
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

  describe('Takeoff Toolbar', () => {
    let takeoffToolbarComponent: TakeoffToolbarComponent;
    let fixture: ComponentFixture<TakeoffAssemblyItemSearchComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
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

  describe('Content Search', () => {
    it('should show library search provider on default', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();

      const contentSearch = fixture.debugElement.query(By.directive(ContentSearchComponent));
      expect((contentSearch.nativeElement as HTMLElement).getAttribute('data-test')).toEqual(
        'assembly-item-search-library'
      );
      expect(contentSearch.injector.get(ContentSearchComponent).options.providers[1].providerKey).toEqual(
        'item-library'
      );
    });

    it('should show library search provider when library search tab clicked', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();

      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      takeoffToolbar.searchClicked.emit(ToolbarOptions.Search);
      fixture.detectChanges();

      const contentSearch = fixture.debugElement.query(By.directive(ContentSearchComponent));
      expect((contentSearch.nativeElement as HTMLElement).getAttribute('data-test')).toEqual(
        'assembly-item-search-library'
      );
    });

    it('should not show assemblies in library search tab', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();

      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      takeoffToolbar.searchClicked.emit(ToolbarOptions.Search);
      fixture.detectChanges();

      const contentSearch = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);
      expect(contentSearch.options.providers.map((provider) => provider.providerKey)).not.toContain('assemblies');
    });

    it('should show custom item list when custom items tab clicked', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();

      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      takeoffToolbar.addCustomItemClicked.emit(ToolbarOptions.CustomItem);
      fixture.detectChanges();

      const customItemComponent = fixture.debugElement.query(By.directive(CustomItemGridComponent));
      expect(customItemComponent).not.toBeNull();
    });

    it('should not load custom item list component when any of other tab clicked', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();

      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      takeoffToolbar.searchClicked.emit(ToolbarOptions.Search);
      fixture.detectChanges();

      const customItemComponent = fixture.debugElement.query(By.directive(CustomItemGridComponent));
      expect(customItemComponent).toBeNull();
    });

    it('should show the custom item component with inputs add-assembly-custom-item-grid for gridstorekey, true for isGridEditingDisabled and false for isToolbarVisible when custom item tab clicked', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();
      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      takeoffToolbar.addCustomItemClicked.emit(ToolbarOptions.CustomItem);
      fixture.detectChanges();

      const customItemComponent = fixture.debugElement.query(By.directive(CustomItemGridComponent));

      expect((customItemComponent.nativeElement as HTMLElement).getAttribute('gridstorekey')).toEqual(
        'add-assembly-custom-item-grid'
      );

      expect(
        (customItemComponent.nativeElement as HTMLElement).getAttribute('ng-reflect-is-grid-editing-disabled')
      ).toEqual('true');

      expect((customItemComponent.nativeElement as HTMLElement).getAttribute('ng-reflect-is-toolbar-visible')).toEqual(
        'false'
      );
    });

    [{ splitPriceAndLaborUnitEnabled: true }, { splitPriceAndLaborUnitEnabled: false }].forEach((testcase) => {
      it('should add an item into the selected Assembly', () => {
        const stateService: StateService = TestBed.inject(StateService);
        const toastService: ToastService = TestBed.inject(ToastService);
        const translocoService = TestBed.inject(TranslocoService);
        const contentProviders = [
          {
            providerKey: 'estimatelineprovider',
            getContentDetails() {
              return EMPTY;
            },
            contentSearchConfig: <any>{},
          },
        ];
        stateService.selectedEstimateId$ = of('estimate-1');
        stateService.contentProviders$ = of(contentProviders);
        stateService.splitPriceAndLaborUnitEnabled$ = of(testcase.splitPriceAndLaborUnitEnabled);
        const addItemSubject = new Subject();
        const options = new ContentSearchOptions();
        options.api = <any>{
          events: {
            searchItemAdded$: addItemSubject.asObservable(),
          },
          clearSelectedResults: jasmine.createSpy('clearSelectedResults'),
        };
        const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
        const response: any = {};
        const getContentItemDetailsSpy = spyOn(estimateLineItemService, 'getContentItemDetails').and.returnValue(
          of(response)
        );
        const successSpy = spyOn(toastService, 'success');
        const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
        const component = fixture.componentInstance;
        component.contentSearchOptions = options;
        fixture.detectChanges();

        const contentSearchComponent = fixture.debugElement
          .query(By.directive(ContentSearchComponent))
          .injector.get(ContentSearchComponent);
        contentSearchComponent.searchReady.emit(options);
        spyOn(translocoService, 'translate')
          .withArgs('estimateTakeoff.addItem.assemblyAddItemSuccess')
          .and.returnValue('Successfully added item to the assembly');
        addItemSubject.next({ providerKey: 'estimatelineprovider', data: { id: '1' } });
        fixture.detectChanges();

        const expectedCreationConfig: EstimateLineItemCreationConfig = {
          itemId: '1',
          estimateId: 'estimate-1',
          contentProvider: contentProviders[0],
          drawingId: 'estimate-1',
          drawingName: undefined,
        };
        expect(getContentItemDetailsSpy).toHaveBeenCalledWith(expectedCreationConfig, testcase.splitPriceAndLaborUnitEnabled);
        expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
        expect(options.api?.clearSelectedResults).toHaveBeenCalled();
      });
    });

    [
      { selectedDrawing: null, expectedId: 'estimate42', expectedName: undefined, splitPriceAndLaborUnitEnabled: false },
      { selectedDrawing: { id: null, name: 'asdf' }, expectedId: 'estimate42', expectedName: 'asdf', splitPriceAndLaborUnitEnabled: true },
      { selectedDrawing: { name: 'qwerty' }, expectedId: 'estimate42', expectedName: 'qwerty', splitPriceAndLaborUnitEnabled: true },
    ].forEach(({ selectedDrawing, expectedId, expectedName, splitPriceAndLaborUnitEnabled }) => {
      it('should set drawingId to the estimateId when adding item to assembly and drawing info is missing', () => {
        const stateService: StateService = TestBed.inject(StateService);
        const toastService: ToastService = TestBed.inject(ToastService);
        const translocoService = TestBed.inject(TranslocoService);
        const contentProviders = [
          {
            providerKey: 'estimatelineprovider',
            getContentDetails() {
              return EMPTY;
            },
            contentSearchConfig: <any>{},
          },
        ];
        stateService.selectedEstimateId$ = of(expectedId);
        stateService.contentProviders$ = of(contentProviders);
        stateService.selectedDrawing$ = of(<any>selectedDrawing);
        stateService.splitPriceAndLaborUnitEnabled$ = of(splitPriceAndLaborUnitEnabled);
        const addItemSubject = new Subject();
        const options = new ContentSearchOptions();
        options.api = <any>{
          events: {
            searchItemAdded$: addItemSubject.asObservable(),
          },
          clearSelectedResults: jasmine.createSpy('clearSelectedResults'),
        };
        const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
        const response: any = {};
        const getContentItemDetailsSpy = spyOn(estimateLineItemService, 'getContentItemDetails').and.returnValue(
          of(response)
        );
        const successSpy = spyOn(toastService, 'success');
        const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
        const component = fixture.componentInstance;
        component.contentSearchOptions = options;
        fixture.detectChanges();

        const contentSearchComponent = fixture.debugElement
          .query(By.directive(ContentSearchComponent))
          .injector.get(ContentSearchComponent);
        contentSearchComponent.searchReady.emit(options);
        spyOn(translocoService, 'translate')
          .withArgs('estimateTakeoff.addItem.assemblyAddItemSuccess')
          .and.returnValue('Successfully added item to the assembly');
        addItemSubject.next({ providerKey: 'estimatelineprovider', data: { id: '1' } });
        fixture.detectChanges();

        const expectedCreationConfig: EstimateLineItemCreationConfig = {
          itemId: '1',
          estimateId: expectedId,
          contentProvider: contentProviders[0],
          drawingId: expectedId,
          drawingName: expectedName,
        };
        expect(getContentItemDetailsSpy).toHaveBeenCalledWith(expectedCreationConfig, splitPriceAndLaborUnitEnabled);
      });
    });

    it('should NOT add an item into the selected Assembly when error occurs', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const toastService: ToastService = TestBed.inject(ToastService);
      const translocoService = TestBed.inject(TranslocoService);
      const contentProviders = [
        {
          providerKey: 'estimatelineprovider',
          getContentDetails() {
            return EMPTY;
          },
          contentSearchConfig: <any>{},
        },
      ];
      stateService.selectedEstimateId$ = of('estimate-1');
      stateService.contentProviders$ = of(contentProviders);
      const addItemSubject = new Subject();
      const options = new ContentSearchOptions();
      options.api = <any>{
        events: {
          searchItemAdded$: addItemSubject.asObservable(),
        },
      };
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();

      const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      const response: any = {};
      const getContentItemDetailsSpy = spyOn(estimateLineItemService, 'getContentItemDetails').and.returnValue(
        throwError(response)
      );
      const errorSpy = spyOn(toastService, 'error');
      spyOn(translocoService, 'translate')
        .withArgs('estimateTakeoff.addItem.assemblyAddItemFailure')
        .and.returnValue('Failed to add item to the assembly');
      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);
      contentSearchComponent.searchReady.emit(options);
      addItemSubject.next({ providerKey: 'estimatelineprovider', data: { id: '1' } });
      fixture.detectChanges();

      expect(getContentItemDetailsSpy).toHaveBeenCalled();
      expect(errorSpy).toHaveBeenCalledWith('Failed to add item to the assembly');
    });

    it('should add an item into the selected Assembly from favourite tab', () => {
      const stateService: StateService = TestBed.inject(StateService);

      const contentProviders = [
        {
          providerKey: 'estimatelineprovider',
          getContentDetails() {
            return EMPTY;
          },
          contentSearchConfig: <any>{},
        },
      ];

      stateService.selectedEstimateId$ = of('estimate-1');
      stateService.contentProviders$ = of(contentProviders);
      const addItemSubject = new Subject();
      const options = new ContentSearchOptions();
      options.api = <any>{
        events: {
          searchItemAdded$: addItemSubject.asObservable(),
        },
        clearSelectedResults: jasmine.createSpy('clearSelectedResults'),
      };

      const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      const response: any = {};
      const getContentItemDetailsSpy = spyOn(estimateLineItemService, 'getContentItemDetails').and.returnValue(
        of(response)
      );

      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);
      contentSearchComponent.searchReady.emit(options);

      addItemSubject.next({ providerKey: 'favorites', data: { id: '1', sourceId: '1', source: 'Assemblies' } });
      fixture.detectChanges();

      expect(getContentItemDetailsSpy).toHaveBeenCalled();
    });
  });

  describe('clickOnOutsideOfSliderPanel', () => {
    it('should close the slider panel if user click outside of slider panel', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();
      spyOn(fixture.componentInstance.closeAssemblyItemSearch, 'emit');

      const assemblyItemSearchContainer = fixture.debugElement.query(By.css('.assembly-item-search-container'))
        .nativeElement as HTMLDivElement;
      assemblyItemSearchContainer.click();

      expect(fixture.componentInstance.closeAssemblyItemSearch.emit).toHaveBeenCalled();
    });

    it('should not close the slider panel if user click inside of slider panel', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();
      spyOn(fixture.componentInstance.closeAssemblyItemSearch, 'emit');

      const sliderPanelComponent = fixture.debugElement.query(By.directive(SliderPanelComponent)).nativeElement;
      sliderPanelComponent.click();

      expect(fixture.componentInstance.closeAssemblyItemSearch.emit).not.toHaveBeenCalled();
    });
  });

  describe('Custom Items', () => {
    it('getDataSourceConfiguration() should be called with catalog="Custom"', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const estimateId = '88877434532432';
      const accessToken = '979659659-23131-2313';
      stateService.selectedEstimateId$ = of(estimateId);
      stateService.accessToken$ = of(accessToken);

      const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      const dataSource = <DataSource>{
        store() {},
        reload() {},
      };
      const getDataSourceConfigurationSpy = spyOn(
        estimateLineItemService,
        'getDataSourceConfiguration'
      ).and.returnValue(dataSource);

      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      component.itemsDataSource = dataSource;
      fixture.detectChanges();

      const expectedRequestOptions = <RequestOptions>{
        authorizationToken: accessToken,
        filterOptions: <FilterOptions>{
          estimateId: estimateId,
          catalog: 'Custom',
        },
      };

      expect(getDataSourceConfigurationSpy).toHaveBeenCalledWith(dataSource, expectedRequestOptions);
    });

    it('should set selectedCustomItems with event data', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const selectedCustomItems: any = [{ id: 1 }, { id: 2 }];
      component.onCustomItemSelectionChanged(selectedCustomItems);

      expect(component.selectedCustomItems).toEqual(selectedCustomItems);
    });

    it('should reset selectedCustomItems while onTakeoffToolbarItemClick called', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const toolbarItem: any = { id: 1 };
      component.onTakeoffToolbarItemClick(toolbarItem);

      expect(component.selectedCustomItems).toEqual([]);
    });

    it('should NOT disable add button while custom items selected', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      takeoffToolbar.addCustomItemClicked.emit(ToolbarOptions.CustomItem);
      const selectedCustomItems: any = [{ id: 1 }, { id: 2 }];
      component.onCustomItemSelectionChanged(selectedCustomItems);
      fixture.detectChanges();

      const addButton = fixture.debugElement.query(By.css('.action-item')).nativeElement;

      expect(addButton.disabled).toBeFalsy();
    });

    it('should disable add button while custom items NOT selected', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      takeoffToolbar.addCustomItemClicked.emit(ToolbarOptions.CustomItem);
      const selectedCustomItems: any = [];
      component.onCustomItemSelectionChanged(selectedCustomItems);
      fixture.detectChanges();

      const addButton = fixture.debugElement.query(By.css('.action-item')).nativeElement;

      expect(addButton.disabled).toBeTruthy();
    });
  });

  describe('getContentProvider', () => {
    const contentProviders = [
      { providerKey: 'assemblies', name: 'assemblies' },
      { providerKey: 'building-data', name: 'building-data' },
      { providerKey: 'item-library', name: 'item-library' },
      { providerKey: 'luckins-uk', name: 'luckins-uk' },
      { providerKey: 'luckins-igh', name: 'luckins-igh' },
      { providerKey: 'topaz-electrical-us', name: 'topaz-electrical-us' },
      { providerKey: 'topaz-electrical-ca', name: 'topaz-electrical-ca' },
    ];

    using
      .cases(
        ['assemblies', Catalog.Assemblies],
        ['building-data', Catalog.BuildingData],
        ['item-library', Catalog.ItemLibrary],
        ['luckins-uk', Catalog.Luckins],
        ['luckins-igh', Catalog.LuckinsIGH],
        ['topaz-electrical-us', Catalog.TopazNaElectrical]
      )
      .it(
        'Should return the correct provider associated with the source Catalog if the provider key is Favorites ',
        (providerName: string, source: Catalog) => {
          const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);

          const contentProvider: any = fixture.componentInstance.getContentProvider(
            {
              providerKey: 'favorites',
              data: {
                source: source,
              },
            },
            <any>contentProviders
          );

          expect(contentProvider.name).toEqual(providerName);
        }
      );

    using
      .cases(
        ['assemblies', Catalog.Assemblies],
        ['building-data', Catalog.BuildingData],
        ['item-library', Catalog.ItemLibrary],
        ['luckins-uk', Catalog.Luckins],
        ['luckins-igh', Catalog.LuckinsIGH],
        ['topaz-electrical-us', Catalog.TopazNaElectrical]
      )
      .it(
        'Should return the correct provider associated with the the provider key if the providerkey is not favorites ',
        (providerKey: string) => {
          const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);

          const contentProvider: any = fixture.componentInstance.getContentProvider(
            { providerKey: providerKey },
            <any>contentProviders
          );

          expect(contentProvider.name).toEqual(providerKey);
        }
      );

    it('Should return topaz-electrical-ca provider for TopazNaElectrical', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);

      const contentProviders = [
        { providerKey: 'assemblies', name: 'assemblies' },
        { providerKey: 'building-data', name: 'building-data' },
        { providerKey: 'item-library', name: 'item-library' },
        { providerKey: 'luckins-uk', name: 'luckins-uk' },
        { providerKey: 'luckins-igh', name: 'luckins-igh' },
        { providerKey: 'topaz-electrical-ca', name: 'topaz-electrical-ca' },
      ];

      const contentProvider: any = fixture.componentInstance.getContentProvider(
        {
          providerKey: 'favorites',
          data: {
            source: Catalog.TopazNaElectrical,
          },
        },
        <any>contentProviders
      );

      expect(contentProvider.name).toEqual('topaz-electrical-ca');
    });
  });

  describe('onContentSearchReady', () => {
    [{ splitPriceAndLaborUnitEnabled: true }, { splitPriceAndLaborUnitEnabled: false }].forEach((testcase) => {
      it('should call addAssemblyComponentItem and emit addAssemblyItem with the added assembly', () => {
        const stateService: StateService = TestBed.inject(StateService);
        const toastService: ToastService = TestBed.inject(ToastService);
        const translocoService = TestBed.inject(TranslocoService);
        const contentProviders = [
          {
            providerKey: 'estimatelineprovider',
            getContentDetails() {
              return EMPTY;
            },
            contentSearchConfig: <any>{},
          },
        ];
        stateService.selectedEstimateId$ = of('estimate-1');
        stateService.contentProviders$ = of(contentProviders);
        stateService.splitPriceAndLaborUnitEnabled$ = of(testcase.splitPriceAndLaborUnitEnabled);
        const addItemSubject = new Subject();
        const options = new ContentSearchOptions();
        options.api = <any>{
          events: {
            searchItemAdded$: addItemSubject.asObservable(),
          },
          clearSelectedResults: jasmine.createSpy('clearSelectedResults'),
        };
        const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
        const response = <any>{ id: '1' };
        const addSpy = spyOn(estimateLineItemService, 'getContentItemDetails').and.returnValue(of(response));
        const successSpy = spyOn(toastService, 'success');

        const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
        const component = fixture.componentInstance;
        component.contentSearchOptions = options;
        component.addAssemblyItem.emit = jasmine.createSpy('emit');
        fixture.detectChanges();

        const contentSearchComponent = fixture.debugElement
          .query(By.directive(ContentSearchComponent))
          .injector.get(ContentSearchComponent);
        contentSearchComponent.searchReady.emit(options);

        spyOn(translocoService, 'translate')
          .withArgs('estimateTakeoff.addItem.assemblyAddItemSuccess')
          .and.returnValue('Successfully added item to the assembly');
        addItemSubject.next({ providerKey: 'estimatelineprovider', data: { id: '1' } });

        fixture.detectChanges();

        const expectedCreationConfig: EstimateLineItemCreationConfig = {
          itemId: '1',
          estimateId: 'estimate-1',
          contentProvider: contentProviders[0],
          drawingId: 'estimate-1',
          drawingName: undefined,
        };
        expect(addSpy).toHaveBeenCalledWith(expectedCreationConfig, testcase.splitPriceAndLaborUnitEnabled);
        expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
        expect(options.api?.clearSelectedResults).toHaveBeenCalled();
        expect(component.addAssemblyItem.emit).toHaveBeenCalledWith(response);
      });
    });

    it('should NOT emit addAssemblyItem with the added assembly when error occurs', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const toastService: ToastService = TestBed.inject(ToastService);
      const translocoService = TestBed.inject(TranslocoService);
      const contentProviders = [
        {
          providerKey: 'estimatelineprovider',
          getContentDetails() {
            return EMPTY;
          },
          contentSearchConfig: <any>{},
        },
      ];
      stateService.selectedEstimateId$ = of('estimate-1');
      stateService.contentProviders$ = of(contentProviders);
      const addItemSubject = new Subject();
      const options = new ContentSearchOptions();
      options.api = <any>{
        events: {
          searchItemAdded$: addItemSubject.asObservable(),
        },
      };
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      component.addAssemblyItem.emit = jasmine.createSpy('emit');
      fixture.detectChanges();

      const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      const response: any = {};
      const addSpy = spyOn(estimateLineItemService, 'getContentItemDetails').and.returnValue(throwError(response));
      const errorSpy = spyOn(toastService, 'error');
      spyOn(translocoService, 'translate')
        .withArgs('estimateTakeoff.addItem.assemblyAddItemFailure')
        .and.returnValue('Failed to add item to the assembly');

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);
      contentSearchComponent.searchReady.emit(options);

      addItemSubject.next({ providerKey: 'estimatelineprovider', data: { id: '1' } });
      fixture.detectChanges();

      expect(addSpy).toHaveBeenCalled();
      expect(errorSpy).toHaveBeenCalledWith('Failed to add item to the assembly');
      expect(component.addAssemblyItem.emit).not.toHaveBeenCalled();
    });
  });

  describe('addCustomItemToAssembly', () => {
    [
      {
        splitPriceAndLaborUnitEnabled: true,
        expectedAssembly: <any>{
          quantity: 1,
          laborTotal: 0,
          netPrice: 0,
          priceTotal: 0,
          discountMultiplier: 1,
          isAssembly: false,
          assemblyItemQuantity: 1,
          assemblyItemFrequency: 1,
          priceQuantity: 1,
          laborQuantity: 1,
          priceLaborUnit: 0
        }
      },
      {
        splitPriceAndLaborUnitEnabled: false,
        expectedAssembly: <any>{
          quantity: 1,
          laborTotal: 0,
          netPrice: 0,
          priceTotal: 0,
          discountMultiplier: 1,
          isAssembly: false,
          assemblyItemQuantity: 1,
          assemblyItemFrequency: 1,
          priceQuantity: 0,
          laborQuantity: 0,
          priceLaborUnit: 1
        }
      }
    ].forEach((testcase) => {
      it('should emit addAssemblyItem with assemblyItemQuantity and assemblyItemFrequency to 1 and drawing information', () => {
        const toastService: ToastService = TestBed.inject(ToastService);
        const successSpy = spyOn(toastService, 'success');
  
        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translate').and.returnValue('Successfully added item to the assembly');
  
        const stateService: StateService = TestBed.inject(StateService);
        const selectedDrawing = <any>{ id: '1', name: 'Level 1' };
        stateService.selectedDrawing$ = of(selectedDrawing);
        stateService.splitPriceAndLaborUnitEnabled$ = of(testcase.splitPriceAndLaborUnitEnabled);
  
        const expectedId = '112';
        Guid.create = jasmine.createSpy('create').and.returnValue(expectedId);
  
        const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
  
        component.selectedCustomItems = <any>[{ id: '100' }];
        const deselectSpy = spyOn(component.shouldDeselectRow, 'next');
        const addAssemblyItemSpy = spyOn(component.addAssemblyItem, 'emit');
  
        component.addCustomItemToAssembly();
  
        const expectedAssembly = <any>{
          ...testcase.expectedAssembly,
          id: expectedId,
          drawingId: selectedDrawing.id,
          drawingName: selectedDrawing.name,
        };
        expect(addAssemblyItemSpy).toHaveBeenCalledWith(expectedAssembly);
        expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
        expect(deselectSpy).toHaveBeenCalledWith(true);
      });
    });

    [
      {
        activeDrawing: null,
        splitPriceAndLaborUnitEnabled: true,
        expectedAssembly: <any>{
          quantity: 1,
          laborTotal: 0,
          netPrice: 0,
          priceTotal: 0,
          discountMultiplier: 1,
          isAssembly: false,
          assemblyItemQuantity: 1,
          assemblyItemFrequency: 1,
          priceQuantity: 1,
          laborQuantity: 1,
          priceLaborUnit: 0,
          drawingName: undefined,
        },
      },
      { activeDrawing: undefined,
        splitPriceAndLaborUnitEnabled: false,
        expectedAssembly: <any>{
          quantity: 1,
          laborTotal: 0,
          netPrice: 0,
          priceTotal: 0,
          discountMultiplier: 1,
          isAssembly: false,
          assemblyItemQuantity: 1,
          assemblyItemFrequency: 1,
          priceQuantity: 0,
          laborQuantity: 0,
          priceLaborUnit: 1,
          drawingName: undefined,
        },
      },
    ].forEach((testcase) => {
      it('should emit addAssemblyItem with drawingId set to estimateId and drawingName undefined when activeDrawing is undefined or null', () => {
        const stateService: StateService = TestBed.inject(StateService);
        stateService.selectedDrawing$ = of(testcase.activeDrawing);
        stateService.splitPriceAndLaborUnitEnabled$ = of(testcase.splitPriceAndLaborUnitEnabled);
        const estimateId = '112346';
        stateService.selectedEstimateId$ = of(estimateId);

        const expectedId = '112';
        Guid.create = jasmine.createSpy('create').and.returnValue(expectedId);

        const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.selectedCustomItems = <any>[{ id: '100' }];
        const addAssemblyItemSpy = spyOn(component.addAssemblyItem, 'emit');

        component.addCustomItemToAssembly();

        const expectedAssembly = <any>{
          ...testcase.expectedAssembly,
          id: expectedId,
          drawingId: estimateId,
        };
        expect(addAssemblyItemSpy).toHaveBeenCalledWith(expectedAssembly);
      });
    });
  });
});
