import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import {
  EstimateTakeoffConfig,
  FilterOptions,
  PriceAndLaborService,
  RequestOptions,
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { CustomItemGridComponent} from '@hcworkspace/hcui/estimate-takeoff/feature';
import { StateService } from '@hcworkspace/hcui/graphical-takeoff/feature';
import { HcuiSharedUiModule, PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { HcuiTakeoffUiModule, TakeoffAddCustomItemComponent } from '@hcworkspace/hcui/takeoff/ui';
import { ToastService } from '@hcworkspace/utils-common';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { MockComponent } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import * as _ from 'lodash';

import { GraphicalTakeoffCustomItemsOverviewComponent } from './graphical-takeoff-custom-items-overview.component';
import { using } from 'jasmine-test-cases';
import { By } from '@angular/platform-browser';

describe('GraphicalTakeoffCustomItemsOverviewComponent', () => {
  const stateService: StateService = <any>{
    accessToken$: EMPTY,
    addEstimateItem() {},
    createEstimateLineItem() {},
    currencySymbol$: of(),
    get estimateIndustry$() {
      return of();
    },
    estimateItemServiceLoadItems(datasource: DataSource, accessToken: string, requestOptions: RequestOptions) {},
    isEstimateItemCreated$: EMPTY,
    isEstimateItemError$: EMPTY,
    get isEUContent$() {
      return of();
    },
    get isSwissRegion$() {
      return of();
    },
    prepareWbsNodeCreation() {},
    selectedEstimateId$: EMPTY,
    updateCustomItemSpinnerSource() {},
    updateCustomItemSubmittedSource() {},
    customerWbsNodes$: EMPTY,
    lastUsedNode$: EMPTY,
    isBaseManageWbsEnabled$: EMPTY,
    isManageWbsSliderOpened$: EMPTY,
    toggleManageWbsSlider() {},
  };

  const config: EstimateTakeoffConfig = <any>{
    estimateItemURI: 'http://service/estimateLineItem',
  };

  let toastServiceStub: ToastService = <any>{
    success(): any {},
    error(message: string) {},
  };

  const priceAndLaborServiceStub = <any>{
    calculateTotalPriceLabor(price: number, labor: number, quantity: number, priceLaborUnit: number) { },
  };

  const mockLicenseFacade = <any> {
    featureServerSideCalculations$: of(true)
  };

  let component;
  let fixture;


  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, HcuiSharedUiModule],
      declarations: [
        GraphicalTakeoffCustomItemsOverviewComponent,
        MockComponent(CustomItemGridComponent),
        MockComponent(TakeoffAddCustomItemComponent)
      ],
      providers: [
        { provide: StateService, useFactory: () => stateService },
        { provide: EstimateTakeoffConfig, useFactory: () => config },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: PriceAndLaborService, useFactory: () => priceAndLaborServiceStub },
        { provide: LicenseFacade, useFactory: () => mockLicenseFacade },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GraphicalTakeoffCustomItemsOverviewComponent);
    component = fixture.componentInstance;

    //these are the inputs to the component.
    component.selectedEstimateId$ = of('123');
    component.accessToken$ = of('1234567890');
    component.featureWBS$ = of(false);
    component.isEstimateItemCreated$ = of();
    component.isEstimateItemError$ = of();
    component.isCustomItemSubmitted$ = of();
    component.isCustomItemSpinnerVisible$ = of(false);
    component.wbsNodes$ = of([]);
    component.currencySymbol$ = of();
    component.isSwissRegion$ = of();
    component.isEUContent$ = of();
    component.estimateIndustry$ = of();
    component.selectedWbsNode$ = of();
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('handleCustomItemDescriptionChange should emit the customItemDescriptionChanged event', () => {
    spyOn(component.customItemDescriptionChanged, 'emit');
    component.handleCustomItemDescriptionChange('Item 2');
    fixture.detectChanges();
    expect(component.customItemDescriptionChanged.emit).toHaveBeenCalled();
  });

  it('onCustomItemQuantityCleared should emit the customItemQuantityCleared event', () => {
    spyOn(component.customItemQuantityCleared, 'emit');
    component.onCustomItemQuantityCleared('');
    fixture.detectChanges();
    expect(component.customItemQuantityCleared.emit).toHaveBeenCalled();
  });

  it('onCustomItemFormSubmit() should call updateCustomItemSpinnerSource() with true and addEstimateItem()', () => {
    component.itemsDataSource = <any>{
      store() {},
    };

    spyOn(component.customItemFormSubmitted, 'emit');

    const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };
    const estimateItem = <EstimateLineItem>{};

    const eventObject = { estimateItem, node: selectedNode };
    component.selectedEstimateId$ = of('123');
    component.accessToken$ = of('1234567890');

    component.ngOnInit();
    fixture.detectChanges();
    component.onCustomItemFormSubmit(eventObject);

    fixture.detectChanges();
    expect(component.isCustomFormSubmitted).toBe(true);
    expect(component.customItemFormSubmitted.emit).toHaveBeenCalled();
  });

  it('estimateItemServiceLoadItems() should be called with catalog="Custom" and distinctBy "ItemId"', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const estimateId = '88877434532432';
    const accessToken = '979659659-23131-2313';

    const dataSource = <DataSource>{
      store() {},
      reload() {},
    };
    const loadItemsSpy = spyOn(stateService, 'estimateItemServiceLoadItems').and.returnValue(dataSource);

    const fixture = TestBed.createComponent(GraphicalTakeoffCustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    component.itemsDataSource = dataSource;
    component.selectedEstimateId$ = of(estimateId);
    component.accessToken$ = of(accessToken);
    component.featureWBS$ = of(false);
    component.isEstimateItemCreated$ = of();
    component.isEstimateItemError$ = of();
    component.isCustomItemSubmitted$ = of();
    component.wbsNodes$ = of([]);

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

  it('should set wbsNodes$ and selectedWbsNode$ when featureWBS$ is true', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffCustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    const stateService: StateService = TestBed.inject(StateService);

    const wbsNode: WbsNode = {nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834'}
    stateService.customerWbsNodes$ = of(<WbsNode[]>[wbsNode]);
    stateService.lastUsedNode$ = of(wbsNode);

    //These are the inputs to the component
    component.selectedEstimateId$ = of('123');
    component.accessToken$ = of('1234567890');
    component.isEstimateItemCreated$ = of();
    component.isEstimateItemError$ = of();
    component.featureWBS$ = of(true);
    component.isCustomItemSubmitted$ = of();
    fixture.detectChanges();

    let wbsNodesResult = [];
    let selectedNodeResult = [];

    component.wbsNodes$.subscribe((nodes) => wbsNodesResult.push(nodes));
    component.selectedWbsNode$.subscribe((node) => selectedNodeResult.push(node));

    expect(wbsNodesResult[0]).toEqual(<WbsNode[]>[wbsNode]);
    expect(selectedNodeResult[0]).toEqual(wbsNode);
  });

  it('should set wbsNodes$ and selectedWbsNode$ to EMPTY when featureWBS$ is false', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffCustomItemsOverviewComponent);
    const component = fixture.componentInstance;

    component.selectedEstimateId$ = of('123');
    component.accessToken$ = of('1234567890');
    component.isEstimateItemCreated$ = of();
    component.isEstimateItemError$ = of();
    component.featureWBS$ = of(false);
    component.isCustomItemSubmitted$ = of();

    fixture.detectChanges();

    expect(component.wbsNodes$).toBe(EMPTY);
    expect(component.selectedWbsNode$).toBe(EMPTY);
  });

  it('should reload the grid, clear the form and stop the spinner only when a custom item is created', () => {
    const stateService: StateService = TestBed.inject(StateService);

    const spinnerSubmittedSourceSpy = spyOn(stateService, 'updateCustomItemSubmittedSource');
    const spinnerSourceSpy = spyOn(stateService, 'updateCustomItemSpinnerSource');
    const dataSource = <any>{
      store() {},
      reload() {},
    };

    spyOn(stateService, 'estimateItemServiceLoadItems').and.returnValue(dataSource);

    const fixture = TestBed.createComponent(GraphicalTakeoffCustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    component.selectedEstimateId$ = of('123');
    component.accessToken$ = of('1234567890');
    component.itemsDataSource = dataSource;
    component.isCustomFormSubmitted = true;

    component.isEstimateItemCreated$ = of(true);
    component.isEstimateItemError$ = of(false);
    component.featureWBS$ = of(false);
    component.isCustomItemSubmitted$ = of();

    fixture.detectChanges();

    expect(spinnerSubmittedSourceSpy).toHaveBeenCalledWith(true);
    expect(spinnerSourceSpy).toHaveBeenCalledWith(false);
  });

  it('should stop the spinner and do not clear the form only for a custom item, in case of error', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const spinnerSubmittedSourceSpy = spyOn(stateService, 'updateCustomItemSubmittedSource');
    const spinnerSourceSpy = spyOn(stateService, 'updateCustomItemSpinnerSource');

    const dataSource = <any>{
      store() {},
      reload() {},
    };
    spyOn(stateService, 'estimateItemServiceLoadItems').and.returnValue(dataSource);

    const fixture = TestBed.createComponent(GraphicalTakeoffCustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    component.selectedEstimateId$ = of('123');
    component.accessToken$ = of('1234567890');
    component.itemsDataSource = dataSource;
    component.isCustomFormSubmitted = true;
    component.isEstimateItemCreated$ = of(false);
    component.isEstimateItemError$ = of(true);
    component.featureWBS$ = of(false);
    component.isCustomItemSubmitted$ = of();

    fixture.detectChanges();

    expect(spinnerSubmittedSourceSpy).toHaveBeenCalledWith(false);
    expect(spinnerSourceSpy).toHaveBeenCalledWith(false);
  });

  it('onCustomItemSelected should clone, edit, and emit the input element', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffCustomItemsOverviewComponent);
    const component = fixture.componentInstance;

    spyOn(component.customItemSelected, 'emit');

    const mockEstimateItem = {
      id: "original_id",
      wbsMetadata: { name: "stuff" },
      quantity: 42
    }

    const mockEstimateItemClone = {
      id: "original_id",
      wbsMetadata: { name: "stuff" },
      quantity: 42
    }

    spyOn(_, 'cloneDeep').and.returnValue(mockEstimateItemClone);
    component.selectedEstimateId$ = of('123');
    component.accessToken$ = of('1234567890');

    component.onCustomItemSelected(mockEstimateItem);

    expect(_.cloneDeep).toHaveBeenCalled();
    expect(component.customItemSelected.emit).toHaveBeenCalledWith(jasmine.objectContaining(
      {
        wbsMetadata: null,
        quantity: null
      }));
  });

  using
  .cases([true, false])
  .it(
    "should open or hide the manage wbs slider",
    (isOpened: boolean) => {
      const stateService: StateService = TestBed.inject(StateService);
      const toggleManageWbsSliderSpy = spyOn(stateService, 'toggleManageWbsSlider');

      component.toggleManageWbsSlider(isOpened);

      expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(isOpened);
      }
  );

  it('should set the top position and height of add takeoff item slider panel', (done) => {
    const takeoffAddCustomItemComponent = fixture.debugElement
      .query(By.directive(TakeoffAddCustomItemComponent))
      .injector.get(TakeoffAddCustomItemComponent);

    expect(takeoffAddCustomItemComponent.panelHeight).toEqual('calc(100% - 48px)');
    expect(takeoffAddCustomItemComponent.panelTopPosition).toEqual('48px');
    done();
  });

  it('should call calculateTotalPriceLabor from PriceAndLaborService and set totalPrice and totalLabor for priceLaborTotal', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffCustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    const priceLaborQuantity: PriceLaborQuantity = {
      price: { price: 10 },
      labor: { labor: 20 },
      quantity: 5,
      priceLaborUnit: 2,
    };
    const priceAndLaborService: PriceAndLaborService = TestBed.inject(PriceAndLaborService);
    const calculateTotalPriceLaborSpy = spyOn(priceAndLaborService, 'calculateTotalPriceLabor').and.returnValue(
      of({ totalPrice: 25, totalLabor: 50 })
    );
    component.priceLaborTotal = priceLaborQuantity;

    component.calculateTotalPriceLabor(priceLaborQuantity);

    expect(calculateTotalPriceLaborSpy).toHaveBeenCalledWith(
      priceLaborQuantity.price.price,
      priceLaborQuantity.labor.labor,
      priceLaborQuantity.quantity,
      priceLaborQuantity.priceLaborUnit
    );
    expect(component.priceLaborTotal.price.totalPrice).toEqual(25);
    expect(component.priceLaborTotal.labor.totalLabor).toEqual(50);
  });
});
