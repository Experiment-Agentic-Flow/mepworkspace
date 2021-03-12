import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { CustomItemsOverviewComponent } from './custom-items-overview.component';
import { StateService } from '../../application-services/state.service';
import { WbsNode } from '@hcworkspace/hcui/wbs/data-access';
import { EstimateLineItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService, EstimateTakeoffConfig, EstimateTakeoffFacade, FilterOptions, RequestOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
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
    prepareWbsNodeCreation() { },
    wbsLastCreatedNode$: EMPTY,
    featureWBS$: EMPTY,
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
  };

  const estimateLineItemServiceStub: EstimateLineItemService = <any>{
    loadItems() { },
    updateCustomItemSubmittedSource() { },
    updateCustomItemSpinnerSource() { },
  };

  const config: EstimateTakeoffConfig = <any>{
    estimateItemURI: 'http://service/estimateLineItem',
  };

  const estimateTakeoffFacadeStub = <any>{
    createEstimateLineItem() { },
  };

  let toastServiceStub: ToastService = <any>{
    success(): any { },
    error(message: string) { }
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
        { provide: ToastService, useFactory: () => toastServiceStub }
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('onCustomItemFormSubmit() should call only prepareWbsNodeCreation() when wbsLastCreatedNode$ is null and featureWbs is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const prepareWbsNodeCreationSpy = spyOn(stateService, 'prepareWbsNodeCreation');
    stateService.featureWBS$ = of(true);
    stateService.selectedEstimateId$ = of('estimateId');
    stateService.accessToken$ = of('accesToken');
    stateService.wbsLastCreatedNode$ = of(null);

    const estimateItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const spinnerSourceSpy = spyOn(estimateItemService, 'updateCustomItemSpinnerSource');
    const formSubmittedSourceSpy = spyOn(estimateItemService, 'updateCustomItemSubmittedSource');

    const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };
    const estimateItem = <EstimateLineItem>{};

    const eventOject = { estimateItem: estimateItem, node: selectedNode };

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    component.itemsDataSource = <any>{
      store() { },
    };
    const insertDataSourceSpy = spyOn(component.itemsDataSource, 'store');

    fixture.detectChanges();

    component.onCustomItemFormSubmit(eventOject);

    expect(prepareWbsNodeCreationSpy).toHaveBeenCalledTimes(1);
    expect(prepareWbsNodeCreationSpy).toHaveBeenCalledWith(selectedNode.nodeName);
    expect(insertDataSourceSpy).not.toHaveBeenCalled();
    expect(spinnerSourceSpy).toHaveBeenCalledWith(true);
    expect(formSubmittedSourceSpy).not.toHaveBeenCalled();
  });

  it('onCustomItemFormSubmit() should call prepareWbsNodeCreation() and addEstimateLineItem() when nodeId is null and featureWbs is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of('estimateId');
    stateService.accessToken$ = of('accesToken');
    const prepareWbsNodeCreationSpy = spyOn(stateService, 'prepareWbsNodeCreation');
    stateService.featureWBS$ = of(true);

    const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };
    const createdNode: WbsNode = {
      id: 'nodeId',
      nodeName: selectedNode.nodeName,
      treeId: '44-231-treeId',
      forestId: 'forestId',
    };
    stateService.wbsLastCreatedNode$ = of(createdNode);

    const estimateItem = <EstimateLineItem>{ estimateId: '887', wbsMetadata: {} };
    const eventOject = { estimateItem: estimateItem, node: selectedNode };

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    spyOn(estimateLineItemService, 'loadItems').and.returnValue(<DataSource>{
      store() { },
      reload() { },
    });

    const spinnerSourceSpy = spyOn(estimateLineItemService, 'updateCustomItemSpinnerSource');
    const formSubmittedSourceSpy = spyOn(estimateLineItemService, 'updateCustomItemSubmittedSource');

    toastServiceStub = TestBed.inject(ToastService);
    const createToastSpy = spyOn(toastServiceStub, 'success');

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const toReturnItem = estimateItem;
    toReturnItem.id = '9999';

    spyOn(component.itemsDataSource, 'store').and.returnValue(<any>{
      insert() {
        return of(toReturnItem);
      },
    });

    component.onCustomItemFormSubmit(eventOject);

    expect(prepareWbsNodeCreationSpy).toHaveBeenCalledTimes(1);
    expect(prepareWbsNodeCreationSpy).toHaveBeenCalledWith(selectedNode.nodeName);

    expect(spinnerSourceSpy).toHaveBeenCalledTimes(2);
    expect(formSubmittedSourceSpy).toHaveBeenCalledWith(true);
    expect(createToastSpy).toHaveBeenCalledTimes(1);
  });

  it('onCustomItemFormSubmit() should call only addEstimateLineItem() when featureWbs is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of('test');
    stateService.accessToken$ = of('accesToken');
    const prepareWbsNodeCreationSpy = spyOn(stateService, 'prepareWbsNodeCreation');
    stateService.featureWBS$ = of(false);

    const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };
    const eventOject = { estimateItem: estimateItem, node: <any>{} };

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    spyOn(estimateLineItemService, 'loadItems').and.returnValue(<DataSource>{
      store() { },
      reload() { },
    });
    const spinnerSourceSpy = spyOn(estimateLineItemService, 'updateCustomItemSpinnerSource');
    const formSubmittedSourceSpy = spyOn(estimateLineItemService, 'updateCustomItemSubmittedSource');

    toastServiceStub = TestBed.inject(ToastService);
    const createToastSpy = spyOn(toastServiceStub, 'success');

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const itemDataSourceStoreSpy = spyOn(component.itemsDataSource, 'store').and.returnValue(<any>{
      insert() {
        return of(<EstimateLineItem>{
          id: '222',
          estimateId: estimateItem.estimateId,
          wbsMetadata: estimateItem.wbsMetadata,
        });
      },
    });

    component.onCustomItemFormSubmit(eventOject);

    expect(prepareWbsNodeCreationSpy).not.toHaveBeenCalled();
    expect(itemDataSourceStoreSpy).toHaveBeenCalled();

    expect(spinnerSourceSpy).toHaveBeenCalledTimes(2);
    expect(formSubmittedSourceSpy).toHaveBeenCalledWith(true);
    expect(createToastSpy).toHaveBeenCalledTimes(1);
  });

  it('onCustomItemFormSubmit() should call only addEstimateLineItem() with wbsMetaData built when node exists and featureWbs is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of('test');
    stateService.accessToken$ = of('accesToken');
    const prepareWbsNodeCreationSpy = spyOn(stateService, 'prepareWbsNodeCreation');
    stateService.featureWBS$ = of(true);

    const selectedNode = <WbsNode>{ id: 'node123', nodeName: 'Level x', treeId: 'tree11', forestId: 'forest22' };
    stateService.wbsLastCreatedNode$ = of(null);

    const estimateItem = <EstimateLineItem>{ estimateId: '887', wbsMetadata: {} };
    const eventOject = { estimateItem: estimateItem, node: selectedNode };

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    spyOn(estimateLineItemService, 'loadItems').and.returnValue(<DataSource>{
      store() { },
      reload() { },
    });
    const spinnerSourceSpy = spyOn(estimateLineItemService, 'updateCustomItemSpinnerSource');
    const formSubmittedSourceSpy = spyOn(estimateLineItemService, 'updateCustomItemSubmittedSource');
    toastServiceStub = TestBed.inject(ToastService);
    const createToastSpy = spyOn(toastServiceStub, 'success');

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const itemDataSourceStoreSpy = spyOn(component.itemsDataSource, 'store').and.returnValue(<any>{
      insert() {
        return of(<EstimateLineItem>{
          id: '888',
          estimateId: estimateItem.estimateId,
          wbsMetadata: estimateItem.wbsMetadata,
        });
      },
    });

    component.onCustomItemFormSubmit(eventOject);

    expect(prepareWbsNodeCreationSpy).not.toHaveBeenCalled();
    expect(itemDataSourceStoreSpy).toHaveBeenCalled();

    expect(spinnerSourceSpy).toHaveBeenCalledTimes(2);
    expect(formSubmittedSourceSpy).toHaveBeenCalledWith(true);
    expect(createToastSpy).toHaveBeenCalledTimes(1);
  });

  it('onCustomItemFormSubmit() should call only addEstimateLineItem() when featureWbs is true and node id and node name are null', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of('test');
    stateService.accessToken$ = of('accesToken');
    const prepareWbsNodeCreationSpy = spyOn(stateService, 'prepareWbsNodeCreation');
    stateService.featureWBS$ = of(true);

    const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };
    const eventOject = { estimateItem: estimateItem, node: <any>{ id: null, name: null } };

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    spyOn(estimateLineItemService, 'loadItems').and.returnValue(<any>{
      store() { },
      reload() { },
    });

    const estimateItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const spinnerSourceSpy = spyOn(estimateItemService, 'updateCustomItemSpinnerSource');
    const formSubmittedSourceSpy = spyOn(estimateItemService, 'updateCustomItemSubmittedSource');
    toastServiceStub = TestBed.inject(ToastService);
    const createToastSpy = spyOn(toastServiceStub, 'success');

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const itemDataSourceStoreSpy = spyOn(component.itemsDataSource, 'store').and.returnValue(<any>{
      insert() {
        return of(<EstimateLineItem>{
          id: '0101',
          estimateId: estimateItem.estimateId,
          wbsMetadata: {},
        });
      },
    });

    component.onCustomItemFormSubmit(eventOject);

    expect(prepareWbsNodeCreationSpy).not.toHaveBeenCalled();
    expect(itemDataSourceStoreSpy).toHaveBeenCalled();

    expect(spinnerSourceSpy).toHaveBeenCalledTimes(2);
    expect(formSubmittedSourceSpy).toHaveBeenCalledWith(true);
    expect(createToastSpy).toHaveBeenCalledTimes(1);
  });

  it('onAddTakeoffItemSubmitted should set isTakeoffItemSliderOpened on false and submit proper model when an item is submitted', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const createSpy = spyOn(estimateTakeoffFacade, 'createEstimateLineItem').and.callFake(() => { });

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const estimateLineItem = <any>{
      id: "testId",
      catalog: "Custom",
      catalogNumber: "1234",
      itemDescription: "description",
      discountMultiplier: 1,
      estimateId: "id123",
      itemId: "itemId123",
      itemType: "type",
      labor: 11,
      laborTotal: 44,
      manufacturer: "manufacturer",
      material: null,
      measureType: ItemMeasureType.Count,
      netPrice: 10,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: "1",
      priceTotal: 40,
      sizeString: "4x3x5",
      sizes: ["4", "3", "5"],
      unitPrice: 10,
      quantity: 4,
      wbsMetadata: {},
      isAssembly: false,
    };
    estimateLineItem.mepWbsTags = [];

    const expectedEstimateLineItem = <EstimateLineItem>{
      id: null,
      catalog: estimateLineItem.catalog,
      catalogNumber: estimateLineItem.catalogNumber,
      itemDescription: estimateLineItem.itemDescription,
      discountMultiplier: estimateLineItem.discountMultiplier,
      estimateId: estimateLineItem.estimateId,
      itemId: estimateLineItem.itemId,
      itemType: estimateLineItem.itemType,
      labor: estimateLineItem.labor,
      laborTotal: estimateLineItem.laborTotal,
      manufacturer: estimateLineItem.manufacturer,
      material: estimateLineItem.material,
      measureType: estimateLineItem.measureType,
      netPrice: estimateLineItem.netPrice,
      priceLaborUnit: estimateLineItem.priceLaborUnit,
      priceLaborUnitDisplayValue: estimateLineItem.priceLaborUnitDisplayValue,
      priceTotal: estimateLineItem.priceTotal,
      sizeString: estimateLineItem.sizeString,
      sizes: estimateLineItem.sizes,
      unitPrice: estimateLineItem.unitPrice,
      quantity: estimateLineItem.quantity,
      wbsMetadata: {},
      isAssembly: false,
    }

    component.onAddTakeoffItemSubmitted(estimateLineItem);

    expect(createSpy).toHaveBeenCalledWith(expectedEstimateLineItem);
    expect(component.isTakeoffItemSliderOpened).toBe(false);
    component.shouldDeselectRow.subscribe((response) => {
      expect(response).toBe(true);
    });
  });

  it('should set isTakeoffItemSliderOpened on true and reset quantity when a row is selected', () => {
    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const estimateLineItem = <EstimateLineItem>{
      id: "testId",
      quantity: 6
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
      store() { },
      reload() { },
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

  it('addEstimateLineItem() should call toastService.error when  the insert is failed', fakeAsync(async () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of('test');
    stateService.accessToken$ = of('accesToken');
    const prepareWbsNodeCreationSpy = spyOn(stateService, 'prepareWbsNodeCreation');
    stateService.featureWBS$ = of(false);

    const estimateItem = <EstimateLineItem>{ estimateId: '123', wbsMetadata: {} };
    const eventOject = { estimateItem: estimateItem, node: <any>{} };

    const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    spyOn(estimateLineItemService, 'loadItems').and.returnValue(<DataSource>{
      store() { },
      reload() { },
    });

    toastServiceStub = TestBed.inject(ToastService);
    const errorSpy = spyOn(toastServiceStub, 'error');

    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const itemDataSourceStoreSpy = spyOn(component.itemsDataSource, 'store').and.returnValue(<any>{
      insert() {
        return Promise.reject(new Error('Promise should not be resolved'));
      },
    });

    component.onCustomItemFormSubmit(eventOject);
    flush();

    expect(prepareWbsNodeCreationSpy).not.toHaveBeenCalled();
    expect(itemDataSourceStoreSpy).toHaveBeenCalled();
    expect(errorSpy).toHaveBeenCalledTimes(1);
  }));
});
