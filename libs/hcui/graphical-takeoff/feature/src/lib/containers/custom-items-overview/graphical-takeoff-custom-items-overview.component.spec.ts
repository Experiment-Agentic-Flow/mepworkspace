import { TestBed, waitForAsync } from '@angular/core/testing';
import { EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffConfig, FilterOptions, RequestOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { CustomItemGridComponent } from '@hcworkspace/hcui/estimate-takeoff/feature';
import { StateService } from '@hcworkspace/hcui/graphical-takeoff/feature';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { TakeoffAddCustomItemComponent } from '@hcworkspace/hcui/takeoff/ui';
import { ToastService } from '@hcworkspace/utils-common';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { MockComponent } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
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
    estimateItemServiceGetConfiguration(datasource: DataSource, requestOptions: RequestOptions) {},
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
    featureServerSideCalculations$: EMPTY,
    featureNewApplicationNavigation$: of(false),
    isLineItemDescriptionUniqueError$: of(true),
    setIsLineItemDescriptionUniqueError(isExists: boolean) {},
    setIsAssemblyDescriptionUniqueError(isExists: boolean) {},
  };

  const config: EstimateTakeoffConfig = <any>{
    estimateItemURI: 'http://service/estimateLineItem',
  };

  let toastServiceStub: ToastService = <any>{
    success(): any {},
    error(message: string) {},
  };
  let component;
  let fixture;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, HcuiSharedUiModule],
        declarations: [
          GraphicalTakeoffCustomItemsOverviewComponent,
          MockComponent(CustomItemGridComponent),
          MockComponent(TakeoffAddCustomItemComponent),
        ],
        providers: [
          { provide: StateService, useFactory: () => stateService },
          { provide: EstimateTakeoffConfig, useFactory: () => config },
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: ToastService, useFactory: () => toastServiceStub },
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
    })
  );

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('onCreateCustomItem should open the add custom item slider and emit createCustomItem ', () => {
    component.isCustomItemSliderOpened = false;
    spyOn(component.createCustomItem, 'emit');

    component.onCreateCustomItem();

    expect(component.isCustomItemSliderOpened).toBe(true);
    expect(component.createCustomItem.emit).toHaveBeenCalled();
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

  it('estimateItemServiceGetConfiguration() should be called with catalog="Custom"', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const estimateId = '88877434532432';
    const accessToken = '979659659-23131-2313';

    const dataSource = <DataSource>{
      store() {},
      reload() {},
    };
    const getDataSourceConfigurationSpy = spyOn(stateService, 'estimateItemServiceGetConfiguration').and.returnValue(
      dataSource
    );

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
      authorizationToken: accessToken,
      filterOptions: <FilterOptions>{
        estimateId: estimateId,
        catalog: 'Custom',
      },
    };

    expect(getDataSourceConfigurationSpy).toHaveBeenCalledTimes(1);
    expect(getDataSourceConfigurationSpy).toHaveBeenCalledWith(dataSource, expectedRequestOptions);
  });

  it('should set wbsNodes$ and selectedWbsNode$ when featureWBS$ is true', () => {
    const fixture = TestBed.createComponent(GraphicalTakeoffCustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    const stateService: StateService = TestBed.inject(StateService);

    const wbsNode: WbsNode = { nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834' };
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

    spyOn(stateService, 'estimateItemServiceGetConfiguration').and.returnValue(dataSource);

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
    spyOn(stateService, 'estimateItemServiceGetConfiguration').and.returnValue(dataSource);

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
      id: 'original_id',
      wbsMetadata: { name: 'stuff' },
      quantity: 42,
    };

    const mockEstimateItemClone = {
      id: 'original_id',
      wbsMetadata: { name: 'stuff' },
      quantity: 42,
    };

    spyOn(_, 'cloneDeep').and.returnValue(mockEstimateItemClone);
    component.selectedEstimateId$ = of('123');
    component.accessToken$ = of('1234567890');

    component.onCustomItemSelected(mockEstimateItem);

    expect(_.cloneDeep).toHaveBeenCalled();
    expect(component.customItemSelected.emit).toHaveBeenCalledWith(
      jasmine.objectContaining({
        wbsMetadata: null,
        quantity: null,
      })
    );
  });

  using.cases([true, false]).it('should open or hide the manage wbs slider', (isOpened: boolean) => {
    const stateService: StateService = TestBed.inject(StateService);
    const toggleManageWbsSliderSpy = spyOn(stateService, 'toggleManageWbsSlider');

    component.toggleManageWbsSlider(isOpened);

    expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(isOpened);
  });

  it('should set the top position and height of add takeoff item slider panel to old values when not using new navigation', (done) => {
    const stateService = TestBed.inject(StateService);
    stateService.featureNewApplicationNavigation$ = of(false);
    const fixture = TestBed.createComponent(GraphicalTakeoffCustomItemsOverviewComponent);

    //These are the inputs to the component
    const component = fixture.componentInstance;
    component.selectedEstimateId$ = of('123');
    component.accessToken$ = of('1234567890');
    component.isCustomFormSubmitted = true;
    component.isEstimateItemCreated$ = of(false);
    component.isEstimateItemError$ = of(true);
    component.featureWBS$ = of(false);
    component.isCustomItemSubmitted$ = of();

    fixture.detectChanges();
    const takeoffAddItemComponent = fixture.debugElement
      .query(By.directive(TakeoffAddCustomItemComponent))
      .injector.get(TakeoffAddCustomItemComponent);

    expect(takeoffAddItemComponent.panelHeight).toEqual('calc(100% - 96px)');
    expect(takeoffAddItemComponent.panelTopPosition).toEqual('48px');
    done();
  });

  it('should set the top position and height of add takeoff item slider panel to new values when using new navigation', (done) => {
    const stateService = TestBed.inject(StateService);
    stateService.featureNewApplicationNavigation$ = of(true);
    const fixture = TestBed.createComponent(GraphicalTakeoffCustomItemsOverviewComponent);

    //These are the inputs to the component
    const component = fixture.componentInstance;
    component.selectedEstimateId$ = of('123');
    component.accessToken$ = of('1234567890');
    component.isCustomFormSubmitted = true;
    component.isEstimateItemCreated$ = of(false);
    component.isEstimateItemError$ = of(true);
    component.featureWBS$ = of(false);
    component.isCustomItemSubmitted$ = of();

    fixture.detectChanges();

    const takeoffAddItemComponent = fixture.debugElement
      .query(By.directive(TakeoffAddCustomItemComponent))
      .injector.get(TakeoffAddCustomItemComponent);

    expect(takeoffAddItemComponent.panelHeight).toEqual('calc(100% - 88px)');
    expect(takeoffAddItemComponent.panelTopPosition).toEqual('40px');
    done();
  });

  it('should open create custom item slider', () => {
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

  it('should close the create custom item slider when custom item form cancelled', () => {
    fixture.componentInstance.isCustomItemSliderOpened = true;
    fixture.detectChanges();

    let addCustomItemSlider = fixture.debugElement
      .query(By.directive(TakeoffAddCustomItemComponent))
      .injector.get(TakeoffAddCustomItemComponent);
    addCustomItemSlider.formCanceled.emit();
    fixture.detectChanges();

    addCustomItemSlider = fixture.debugElement
      .query(By.directive(TakeoffAddCustomItemComponent))
      .injector.get(TakeoffAddCustomItemComponent);
    expect(addCustomItemSlider.isSliderOpen).toBeFalsy();
  });

  it('should call setIsLineItemDescriptionUniqueError with false on onCreateCustomItem', () => {
    const setUniqueValidationSpy = spyOn(stateService, 'setIsLineItemDescriptionUniqueError');
    fixture.detectChanges();
    component.onCreateCustomItem();

    expect(setUniqueValidationSpy).toHaveBeenCalledWith(false);
  });

  it('should call setIsAssemblyDescriptionUniqueError with false on onCreateCustomItem', () => {
    const setUniqueValidationSpy = spyOn(stateService, 'setIsAssemblyDescriptionUniqueError');
    fixture.detectChanges();
    component.onCreateCustomItem();

    expect(setUniqueValidationSpy).toHaveBeenCalledWith(false);
  });

  it('should show error duplicate item description on custom item slider', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isLineItemDescriptionUniqueError$ = new BehaviorSubject(true).asObservable();

    fixture.detectChanges();

    const addCustomItemSlider = fixture.debugElement
      .query(By.directive(TakeoffAddCustomItemComponent))
      .injector.get(TakeoffAddCustomItemComponent);
    expect(addCustomItemSlider.isLineItemDescriptionUniqueError).toBeTruthy();
  });
});
