import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { CustomItemsOverviewComponent } from './custom-items-overview.component';
import { StateService } from '../../application-services/state.service';
import { Catalog, EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import {
  EstimateLineItemService,
  EstimateTakeoffConfig,
  EstimateTakeoffFacade,
  FilterOptions,
  RequestOptions,
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import DataSource from 'devextreme/data/data_source';
import { MockComponent } from 'ng-mocks';
import { TakeoffAddCustomItemComponent } from '@hcworkspace/hcui/shared/ui';
import { CustomItemGridComponent } from '../../components/custom-item-grid/custom-item-grid.component';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('CustomItemsOverviewComponent', () => {
  const stateService: StateService = <any>{
    selectedEstimateId$: EMPTY,
    accessToken$: EMPTY,
    prepareWbsNodeCreation() {},
    wbsLastCreatedNode$: EMPTY,
    featureWBS$: EMPTY,
    lastUsedNode$: of(),
    lastEstimateIdUsed$: of(),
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
    addEstimateItem() {},
    setLastEstimateIdUsed() {},
    setLastUsedNode() {},
  };

  const estimateLineItemServiceStub: EstimateLineItemService = <any>{
    loadItems() {},
    updateCustomItemSubmittedSource() {},
    updateCustomItemSpinnerSource() {},
  };

  const config: EstimateTakeoffConfig = <any>{
    estimateItemURI: 'http://service/estimateLineItem',
  };

  const estimateTakeoffFacadeStub = <any>{
    createEstimateLineItem() {},
    isEstimateItemCreated$: EMPTY,
    isEstimateItemError$: EMPTY,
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
        MockComponent(CustomItemGridComponent),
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

  it('onCustomItemFormSubmit() should call updateCustomItemSpinnerSource() with true and addEstimateItem()', () => {
    const estimateItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const spinnerSourceSpy = spyOn(estimateItemService, 'updateCustomItemSpinnerSource');

    const stateService: StateService = TestBed.inject(StateService);
    const addEstimateItemSpy = spyOn(stateService, 'addEstimateItem');
    const lastEstimateIdUsed = 'lastEstimateIdUsed';
    stateService.lastEstimateIdUsed$ = of(lastEstimateIdUsed);

    const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };
    const estimateItem = <EstimateLineItem>{estimateId: lastEstimateIdUsed};

    const eventOject = { estimateItem: estimateItem, node: selectedNode };

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    component.itemsDataSource = <any>{
      store() {},
    };

    fixture.detectChanges();

    component.onCustomItemFormSubmit(eventOject);

    expect(spinnerSourceSpy).toHaveBeenCalledTimes(1);
    expect(spinnerSourceSpy).toHaveBeenCalledWith(true);
    expect(addEstimateItemSpy).toHaveBeenCalledWith(eventOject.estimateItem, eventOject.node);
    expect(component.isCustomFormSubmitted).toBeTruthy();
  });

  it('onAddTakeoffItemSubmitted should set isCustomFormSubmitted on false and submit proper model when an item is submitted', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const addEstimateItemSpy = spyOn(stateService, 'addEstimateItem');
    stateService.lastEstimateIdUsed$ = of('');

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
    };
    const eventOject = { estimateItem: estimateLineItem, node: selectedNode };

    component.onAddTakeoffItemSubmitted(eventOject);

    expect(addEstimateItemSpy).toHaveBeenCalledWith(estimateLineItem, selectedNode);
    expect(component.isCustomFormSubmitted).toBeFalsy();
  });

  it('should set isTakeoffItemSliderOpened on true and reset quantity when a row is selected', () => {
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

  it('loadItems() should be called with catalog="Custom" and distinctBy "ItemId"', () => {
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
    const loadItemsSpy = spyOn(estimateLineItemService, 'loadItems').and.returnValue(dataSource);

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    component.itemsDataSource = dataSource;
    fixture.detectChanges();

    const expectedRequestOptions = <RequestOptions>{
      filterOptions: <FilterOptions>{
        estimateId: estimateId,
        catalog: 'Custom',
      },
      distinctBy: 'ItemId',
    };

    expect(loadItemsSpy).toHaveBeenCalledTimes(1);
    expect(loadItemsSpy).toHaveBeenCalledWith(dataSource, accessToken, expectedRequestOptions);
  });

  it('should set wbsNodes$ with customerWbsNodes$ when featureWBS$ is true', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureWBS$ = of(true);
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

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.wbsNodes$).toBe(EMPTY);
  });

  it('should reload the grid, clear the form and stop the spinner only when a custom item is created', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.isEstimateItemCreated$ = of(true);

    const estimateItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const spinnerSubmittedSourceSpy = spyOn(estimateItemService, 'updateCustomItemSubmittedSource');
    const spinnerSourceSpy = spyOn(estimateItemService, 'updateCustomItemSpinnerSource');

    const dataSource = <any>{
      store() {},
      reload() {},
    };
    spyOn(estimateItemService, 'loadItems').and.returnValue(dataSource);

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    component.itemsDataSource = dataSource;
    component.isCustomFormSubmitted = true;
    fixture.detectChanges();

    expect(spinnerSubmittedSourceSpy).toHaveBeenCalledWith(true);
    expect(spinnerSourceSpy).toHaveBeenCalledWith(false);
  });

  it('should stop the spinner and do not clear the form only for a custom item, in case of error', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.isEstimateItemError$ = of(true);

    const estimateItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const spinnerSubmittedSourceSpy = spyOn(estimateItemService, 'updateCustomItemSubmittedSource');
    const spinnerSourceSpy = spyOn(estimateItemService, 'updateCustomItemSpinnerSource');

    const dataSource = <any>{
      store() {},
      reload() {},
    };
    spyOn(estimateItemService, 'loadItems').and.returnValue(dataSource);

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    component.itemsDataSource = dataSource;
    component.isCustomFormSubmitted = true;
    fixture.detectChanges();

    expect(spinnerSubmittedSourceSpy).toHaveBeenCalledWith(false);
    expect(spinnerSourceSpy).toHaveBeenCalledWith(false);
  });

  it('should set lastUsedNode to null if we switched to another estimate', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const wbsNode: WbsNode = {nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834'}
    stateService.lastUsedNode$ = of(<WbsNode>wbsNode);
    const lastEstimateIdUsed = 'lastEstimateIdUsed';
    stateService.lastEstimateIdUsed$ = of(lastEstimateIdUsed);
    const estimateId = 'newEstimateId';
    const accessToken = '979659659-23131-2313';
    stateService.selectedEstimateId$ = of(estimateId);
    stateService.accessToken$ = of(accessToken);

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.lastUsedNode).toEqual(null);
  });

  it('should set lastUsedNode', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const wbsNode: WbsNode = {nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834'}
    stateService.lastUsedNode$ = of(<WbsNode>wbsNode);
    const lastEstimateIdUsed = 'lastEstimateIdUsed';
    stateService.lastEstimateIdUsed$ = of(lastEstimateIdUsed);
    const estimateId = lastEstimateIdUsed;
    const accessToken = '979659659-23131-2313';
    stateService.selectedEstimateId$ = of(estimateId);
    stateService.accessToken$ = of(accessToken);

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    component.selectedEstimateId = 'lastEstimateIdUsed';
    fixture.detectChanges();

    expect(component.lastUsedNode).toEqual(wbsNode);
  });

  it('should set lastEstimateIdUsed', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const lastEstimateIdUsed = 'lastEstimateIdUsed';
    stateService.lastEstimateIdUsed$ = of(lastEstimateIdUsed);

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.lastEstimateIdUsed).toEqual(lastEstimateIdUsed);
  });

  it('onCustomItemFormSubmit() should set lastUsedNode() to null when we have no node selected', () => {
    const selectedNode = <WbsNode>{ id: null, nodeName: null };
    const estimateItem = <EstimateLineItem>{};
    const eventObject = { estimateItem: estimateItem, node: selectedNode };

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onCustomItemFormSubmit(eventObject);

    expect(component.lastUsedNode).toEqual(null);
  });

  it('onCustomItemFormSubmit() should set setLastEstimateIdUsed() to null when we have no node selected', () => {
    const selectedNode = <WbsNode>{ id: null, nodeName: null };
    const estimateItem = <EstimateLineItem>{estimateId: 'estimateId1'};
    const eventObject = { estimateItem: estimateItem, node: selectedNode };
    const stateService: StateService = TestBed.inject(StateService);
    const setLastEstimateIdUsedSpy = spyOn(stateService, 'setLastEstimateIdUsed');

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;

    component.onCustomItemFormSubmit(eventObject);

    expect(component.lastEstimateIdUsed).toEqual(estimateItem.estimateId);
    expect(setLastEstimateIdUsedSpy).toHaveBeenCalledWith(estimateItem.estimateId);
    expect(component.lastUsedNode).toEqual(null);
  });

  it('onAddTakeoffItemSubmitted() should set lastUsedNode() to null when we have no node selected', () => {
    const selectedNode = <WbsNode>{ id: null, nodeName: null };
    const estimateItem = <EstimateLineItem>{};
    const eventObject = { estimateItem: estimateItem, node: selectedNode };

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onAddTakeoffItemSubmitted(eventObject);

    expect(component.lastUsedNode).toEqual(null);
  });

  it('onAddTakeoffItemSubmitted() should set setLastEstimateIdUsed() to null when we have no node selected', () => {
    const selectedNode = <WbsNode>{ id: null, nodeName: null };
    const estimateItem = <EstimateLineItem>{estimateId: 'estimateId1'};
    const eventObject = { estimateItem: estimateItem, node: selectedNode };
    const stateService: StateService = TestBed.inject(StateService);
    const setLastEstimateIdUsedSpy = spyOn(stateService, 'setLastEstimateIdUsed');

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;

    component.onAddTakeoffItemSubmitted(eventObject);

    expect(component.lastEstimateIdUsed).toEqual(estimateItem.estimateId);
    expect(setLastEstimateIdUsedSpy).toHaveBeenCalledWith(estimateItem.estimateId);
    expect(component.lastUsedNode).toEqual(null);
  });
});
