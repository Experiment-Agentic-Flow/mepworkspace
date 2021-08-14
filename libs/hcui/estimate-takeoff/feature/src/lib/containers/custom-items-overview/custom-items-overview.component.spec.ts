import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { CustomItemsOverviewComponent } from './custom-items-overview.component';
import { StateService } from '../../application-services/state.service';
import { Catalog, EstimateLineItem, ItemMeasureType, WbsNode } from '@hcworkspace/data-models/estimate-models';
import {
  EstimateLineItemService,
  EstimateTakeoffConfig,
  EstimateTakeoffFacade,
  FilterOptions,
  RequestOptions,
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import DataSource from 'devextreme/data/data_source';
import { MockComponent } from 'ng-mocks';
import { TakeoffAddCustomItemComponent, TakeoffAddItemComponent } from '@hcworkspace/hcui/takeoff/ui';
import { CustomItemGridComponent } from '../../components/custom-item-grid/custom-item-grid.component';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';
import { By } from '@angular/platform-browser';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { ManageWorkBreakdownsComponent } from '@hcworkspace/hcui/wbs/feature';

describe('CustomItemsOverviewComponent', () => {
  const stateService: StateService = <any>{
    selectedEstimateId$: EMPTY,
    accessToken$: EMPTY,
    prepareWbsNodeCreation() {},
    wbsLastCreatedNode$: EMPTY,
    featureWBS$: EMPTY,
    lastUsedNode$: EMPTY,
    currencySymbol$: of(),
    get isEUContent$() {
      return of();
    },
    get estimateIndustry$() {
      return of();
    },
    get isSwissRegion$() {
      return of();
    },
    toggleManageWbsSlider() {},
    featureServerSideCalculations$: EMPTY,
    get selectedDrawing$() {
      return EMPTY;
    },
    featureNewApplicationNavigation$: EMPTY,
  };

  const estimateLineItemServiceStub: EstimateLineItemService = <any>{
    getDataSourceConfiguration() {},
  };

  const config: EstimateTakeoffConfig = <any>{
    estimateItemURI: 'http://service/estimateLineItem',
  };

  const estimateTakeoffFacadeStub = <any>{
    createEstimateLineItem() {},
    get isLineItemCreated$() {
      return EMPTY;
    },
    get isLineItemError$() {
      return EMPTY;
    },
    isLineItemDescriptionUniqueError$: EMPTY,
    setIsLineItemDescriptionUniqueError(isExists: boolean) {},
    setIsAssemblyDescriptionUniqueError() {},
    saveLineItem() {},
    setIsAssemblyDescriptionUniqueError() {}
  };

  let toastServiceStub: ToastService = <any>{
    success(): any {},
    error(message: string) {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        CustomItemsOverviewComponent,
        MockComponent(TakeoffAddCustomItemComponent),
        MockComponent(TakeoffAddItemComponent),
        MockComponent(CustomItemGridComponent),
        MockComponent(ManageWorkBreakdownsComponent)
      ],
      providers: [
        { provide: StateService, useFactory: () => stateService },
        { provide: EstimateLineItemService, useFactory: () => estimateLineItemServiceStub },
        { provide: EstimateTakeoffConfig, useFactory: () => config },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ToastService, useFactory: () => toastServiceStub },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('onCustomItemFormSubmit() should set isCustomItemSpinnerVisible with true and saveLineItem()', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(true);
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const saveLineItemSpy = spyOn(estimateTakeoffFacade, 'saveLineItem');

    const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };
    const estimateItem = <EstimateLineItem>{};

    const eventOject = { estimateItem: estimateItem, node: selectedNode };

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    component.itemsDataSource = <any>{
      store() {},
    };

    fixture.detectChanges();

    component.onCustomItemFormSubmit(eventOject);

    expect(component.isCustomItemSpinnerVisible).toBeTruthy();
    expect(saveLineItemSpy).toHaveBeenCalledWith(eventOject.estimateItem, eventOject.node, true);
    expect(component.isCustomFormSubmitted).toBeTruthy();
  });

  it('onAddTakeoffItemSubmitted should set isCustomFormSubmitted on false and submit proper model when an item is submitted', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const estimateId = '88877434532432';
    stateService.selectedEstimateId$ = of(estimateId);
    stateService.featureWBS$ = of(false);
    const drawing: Drawing = <any>{
      id: 'id',
      name: 'name',
    };
    spyOnProperty(stateService, 'selectedDrawing$').and.returnValue(of(drawing));

    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const saveLineItemSpy = spyOn(estimateTakeoffFacade, 'saveLineItem');

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };

    const estimateLineItem = <EstimateLineItem>{
      catalog: Catalog.Luckins,
      discountMultiplier: 1,
      estimateId: '',
      id: null,
      isAssembly: false,
      itemDescription: 'Test Description',
      itemId: '',
      itemType: 'Test type',
      labor: 1,
      laborTotal: 1,
      manufacturer: 'Test manufacturer',
      material: 'Material',
      netPrice: 0,
      priceLaborUnit: 0,
      priceLaborUnitDisplayValue: '0',
      priceTotal: 0,
      quantity: 1,
      sizeString: 'Nosize',
      sizes: [],
      unitPrice: 0,
      wbsMetadata: {},
      catalogNumber: '',
      measureType: null,
      drawingId: drawing.id,
      drawingName: drawing.name,
    };
    const eventOject = { estimateItem: estimateLineItem, node: selectedNode };

    component.onAddTakeoffItemSubmitted(eventOject);

    expect(saveLineItemSpy).toHaveBeenCalledWith(estimateLineItem, selectedNode, false);
    expect(component.isCustomFormSubmitted).toBeFalsy();
  });

  it('should set isTakeoffItemSliderOpened on true, reset quantity and call toggleManageWbsSlider with false when a row is selected', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const toggleManageWbsSliderSpy = spyOn(stateService, 'toggleManageWbsSlider');
    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const estimateLineItem = <EstimateLineItem>{
      id: 'testId',
      quantity: 6,
    };

    component.onCustomItemSelected([estimateLineItem]);

    expect(component.isTakeoffItemSliderOpened).toBe(true);
    expect(component.selectedCustomItem.quantity).toBe(null);
    expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(false);
  });

  it('should set isTakeoffItemSliderOpened on false when cancel button is pressed', () => {
    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onCancelForm();

    component.shouldDeselectRow.subscribe((response) => {
      expect(response).toBe(true);
    });
    expect(component.isTakeoffItemSliderOpened).toBe(false);
  });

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
    const getDataSourceConfigurationSpy = spyOn(estimateLineItemService, 'getDataSourceConfiguration').and.returnValue(
      dataSource
    );

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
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

  it('should set wbsNodes$ with customerWbsNodes$ when featureWBS$ is true', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(true);
    stateService.lastUsedNode$ = of(null);
    stateService.customerWbsNodes$ = of(<WbsNode[]>{});

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emit = [];
    component.wbsNodes$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(<WbsNode[]>{});
  });

  it('should set wbsNodes$ to EMPTY when featureWBS$ is false', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(false);
    stateService.lastUsedNode$ = of(null);

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.wbsNodes$).toBe(EMPTY);
  });

  it('should reload the grid, clear the form and stop the spinner only when a custom item is created', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    spyOnProperty(estimateTakeoffFacade, 'isLineItemCreated$').and.returnValue(of(true));

    const dataSource = <any>{
      store() {},
      reload() {},
    };

    const estimateItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    spyOn(estimateItemService, 'getDataSourceConfiguration').and.returnValue(dataSource);

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    component.itemsDataSource = dataSource;
    component.isCustomFormSubmitted = true;
    fixture.detectChanges();

    expect(component.isCustomItemSubmitted).toBeTruthy();
    expect(component.isCustomItemSpinnerVisible).toBeFalsy();
  });

  it('should stop the spinner and do not clear the form only for a custom item, in case of error', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    spyOnProperty(estimateTakeoffFacade, 'isLineItemError$').and.returnValue(of(true));

    const dataSource = <any>{
      store() {},
      reload() {},
    };

    const estimateItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    spyOn(estimateItemService, 'getDataSourceConfiguration').and.returnValue(dataSource);

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    component.itemsDataSource = dataSource;
    component.isCustomFormSubmitted = true;
    fixture.detectChanges();

    expect(component.isCustomItemSpinnerVisible).toBeFalsy();
    expect(component.isCustomItemSubmitted).toBeFalsy();
  });

  it('should set selectedWbsNode$ with lastUsedNode$ when featureWBS is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const wbsNode: WbsNode = { nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834' };
    stateService.lastUsedNode$ = of(<WbsNode>wbsNode);
    stateService.featureWBS$ = of(true);

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emit = [];
    component.selectedWbsNode$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(wbsNode);
  });

  it('should set selectedWbsNode$ to EMPTY when featureWBS$ is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(false);

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.selectedWbsNode$).toBe(EMPTY);
  });

  using.cases([true, false]).it('should open or hide the manage wbs slider', (isOpened: boolean) => {
    const stateService: StateService = TestBed.inject(StateService);
    const toggleManageWbsSliderSpy = spyOn(stateService, 'toggleManageWbsSlider');

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.toggleManageWbsSlider(isOpened);

    expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(isOpened);
  });

  it('should set the top position and height of selected custom item slider panel when the new application navigation is not enabled', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureNewApplicationNavigation$ = of(false);
    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    fixture.detectChanges();

    const takeoffAddItemComponent = fixture.debugElement
      .query(By.directive(TakeoffAddItemComponent))
      .injector.get(TakeoffAddItemComponent);

    expect(takeoffAddItemComponent.panelHeight).toEqual('calc(100% - 143px)');
    expect(takeoffAddItemComponent.panelTopPosition).toEqual('95px');
  });

  it('should set the top position and height of selected custom item slider panel when the new application navigation is enabled', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureNewApplicationNavigation$ = of(true);
    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    fixture.detectChanges();

    const takeoffAddItemComponent = fixture.debugElement
      .query(By.directive(TakeoffAddItemComponent))
      .injector.get(TakeoffAddItemComponent);

    expect(takeoffAddItemComponent.panelHeight).toEqual('calc(100% - 133px)');
    expect(takeoffAddItemComponent.panelTopPosition).toEqual('85px');
  });

  it('should set the top position and height of add takeoff item slider panel when the new application navigation is not enabled', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureNewApplicationNavigation$ = of(false);
    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    fixture.detectChanges();

    const takeoffAddCustomItemComponent = fixture.debugElement
      .query(By.directive(TakeoffAddCustomItemComponent))
      .injector.get(TakeoffAddCustomItemComponent);

    expect(takeoffAddCustomItemComponent.panelHeight).toEqual('calc(100% - 143px)');
    expect(takeoffAddCustomItemComponent.panelTopPosition).toEqual('95px');
  });

  it('should set the top position and height of add takeoff item slider panel when the new application navigation is enabled', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureNewApplicationNavigation$ = of(true);
    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    fixture.detectChanges();

    const takeoffAddItemComponent = fixture.debugElement
      .query(By.directive(TakeoffAddItemComponent))
      .injector.get(TakeoffAddItemComponent);

    expect(takeoffAddItemComponent.panelHeight).toEqual('calc(100% - 133px)');
    expect(takeoffAddItemComponent.panelTopPosition).toEqual('85px');
  });

  it('should call toggleManageWbsSlider with false on ngOnDestroy', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const toggleManageWbsSliderSpy = spyOn(stateService, 'toggleManageWbsSlider');

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnDestroy();

    expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(false);
  });

  it('should open create custom item slider', () => {
    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    fixture.detectChanges();

    const customItemGrid = fixture.debugElement
      .query(By.directive(CustomItemGridComponent))
      .injector.get(CustomItemGridComponent);
    customItemGrid.createCustomItem.emit();
    fixture.detectChanges();

    const addCustomItemSlider = fixture.debugElement
      .query(By.directive(TakeoffAddCustomItemComponent))
      .injector.get(TakeoffAddCustomItemComponent);
    expect(addCustomItemSlider.isSliderOpen).toBeTruthy();
  });

  it('onCustomItemFormSubmit should call addEstimateItem with activeDrawing details', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(true);
    const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };
    const estimateItem = <EstimateLineItem>{};
    const eventOject = { estimateItem: estimateItem, node: selectedNode };
    const drawing: Drawing = <any>{
      id: 'id',
      name: 'name',
    };
    spyOnProperty(stateService, 'selectedDrawing$').and.returnValue(of(drawing));
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const saveLineItemSpy = spyOn(estimateTakeoffFacade, 'saveLineItem');

    const newEstimateItem = <EstimateLineItem>{
      drawingId: drawing.id,
      drawingName: drawing.name,
    };

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onCustomItemFormSubmit(eventOject);

    expect(saveLineItemSpy).toHaveBeenCalledWith(newEstimateItem, selectedNode, true);
  });

  it('onAddTakeoffItemSubmitted should call saveLineItem with activeDrawing details', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(true);
    const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };
    const estimateItem = <EstimateLineItem>{};
    const eventOject = { estimateItem: estimateItem, node: selectedNode };
    const drawing: Drawing = <any>{
      id: 'id',
      name: 'name',
    };
    spyOnProperty(stateService, 'selectedDrawing$').and.returnValue(of(drawing));
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const saveLineItemSpy = spyOn(estimateTakeoffFacade, 'saveLineItem');

    const newEstimateItem = <EstimateLineItem>{
      id: null,
      catalog: undefined,
      catalogNumber: undefined,
      itemDescription: undefined,
      discountMultiplier: undefined,
      estimateId: undefined,
      itemId: undefined,
      itemType: undefined,
      labor: undefined,
      laborTotal: undefined,
      manufacturer: undefined,
      material: undefined,
      measureType: undefined,
      netPrice: undefined,
      priceLaborUnit: undefined,
      priceLaborUnitDisplayValue: undefined,
      priceTotal: undefined,
      sizeString: undefined,
      sizes: undefined,
      unitPrice: undefined,
      quantity: undefined,
      wbsMetadata: undefined,
      isAssembly: undefined,
      drawingId: drawing.id,
      drawingName: drawing.name,
    };

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onAddTakeoffItemSubmitted(eventOject);

    expect(saveLineItemSpy).toHaveBeenCalledWith(newEstimateItem, selectedNode, true);
  });

  it('should set activeDrawing', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const drawing: Drawing = <any>{
      id: 'id',
      name: 'name',
    };
    spyOnProperty(stateService, 'selectedDrawing$').and.returnValue(of(drawing));

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.activeDrawing).toEqual(drawing);
  });

  it('should show error duplicate item description on custom item slider', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.isLineItemDescriptionUniqueError$ = new BehaviorSubject(true).asObservable();

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    fixture.detectChanges();

    const addCustomItemSlider = fixture.debugElement
      .query(By.directive(TakeoffAddCustomItemComponent))
      .injector.get(TakeoffAddCustomItemComponent);
    expect(addCustomItemSlider.isLineItemDescriptionUniqueError).toBeTruthy();
  });

  it('should update the selected custom item measure type when changes are made', () => {
    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    fixture.componentInstance.selectedCustomItem = <any>{};
    fixture.detectChanges();

    const takeoffAddItemComponent = fixture.debugElement
      .query(By.directive(TakeoffAddItemComponent))
      .injector.get(TakeoffAddItemComponent);

    takeoffAddItemComponent.measureTypeChanged.emit(ItemMeasureType.Length);

    expect(fixture.componentInstance.selectedCustomItem.measureType).toEqual(ItemMeasureType.Length);
  });

  it('should update the selected custom item quantity when changes are made', () => {
    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    fixture.componentInstance.selectedCustomItem = <any>{};
    fixture.detectChanges();

    const takeoffAddItemComponent = fixture.debugElement
      .query(By.directive(TakeoffAddItemComponent))
      .injector.get(TakeoffAddItemComponent);

    takeoffAddItemComponent.estimateLineItemQuantityChanged.emit(10);

    expect(fixture.componentInstance.selectedCustomItem.quantity).toEqual(10);
  });

  it('should update the selected custom item quantity when cleared', () => {
    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    fixture.componentInstance.selectedCustomItem = <any>{};
    fixture.detectChanges();

    const takeoffAddItemComponent = fixture.debugElement
      .query(By.directive(TakeoffAddItemComponent))
      .injector.get(TakeoffAddItemComponent);

    takeoffAddItemComponent.estimateLineItemQuantityCleared.emit();

    expect(fixture.componentInstance.selectedCustomItem.quantity).toEqual(0);
  });
});
