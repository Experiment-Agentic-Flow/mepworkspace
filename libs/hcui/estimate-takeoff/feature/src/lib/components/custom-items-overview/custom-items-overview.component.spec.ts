import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { CustomItemsOverviewComponent } from './custom-items-overview.component';
import { StateService } from '../../application-services/state.service';
import {
  EstimateLineItemService,
  EstimateTakeoffFacade,
  RequestOptions,
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { CustomItemGridComponent } from '../../components/custom-item-grid/custom-item-grid.component';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ManageExtendedWbsComponent } from '@hcworkspace/hcui/wbs/feature';
import { TakeoffAddItemComponent } from '../../components/takeoff-add-item/takeoff-add-item.component';
import { By } from '@angular/platform-browser';
import { Catalog, EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import DataSource from 'devextreme/data/data_source';
import { TakeoffCreateCustomItemComponent } from '../../components/takeoff-create-custom-item/takeoff-create-custom-item.component';
import { TakeoffReplaceItemComponent } from '../takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component';

describe('CustomItemsOverviewComponent', () => {
  beforeEach(
    waitForAsync(() => {
      const stateServiceStub = MockService(StateService, {
        selectedEstimateId$: EMPTY,
        accessToken$: EMPTY,
        wbsLastCreatedNode$: EMPTY,
        currencySymbol$: EMPTY,
        isEUContent$: EMPTY,
        estimateIndustry$: EMPTY,
        isSwissRegion$: EMPTY,
        featureServerSideCalculations$: EMPTY,
        selectedDrawing$: EMPTY,
        toggleManageWbsSlider: () => {},
        featureReplaceLineItem$: of(),
      });

      const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
        isLineItemCreated$: EMPTY,
        isLineItemError$: EMPTY,
        isLineItemDescriptionUniqueError$: EMPTY,
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule],
        declarations: [
          CustomItemsOverviewComponent,
          MockComponent(TakeoffCreateCustomItemComponent),
          MockComponent(TakeoffAddItemComponent),
          MockComponent(CustomItemGridComponent),
          MockComponent(ManageExtendedWbsComponent),
          MockComponent(TakeoffReplaceItemComponent),
        ],
        providers: [
          { provide: StateService, useFactory: () => stateServiceStub },
          { provide: EstimateLineItemService, useFactory: () => MockService(EstimateLineItemService) },
          { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: ToastService, useFactory: () => MockService(ToastService) },
        ],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('Takeoff create custom item', () => {
    describe('Panel configuration', () => {
      let fixture: ComponentFixture<CustomItemsOverviewComponent>;

        beforeEach(() => {
          const stateService = TestBed.inject(StateService);
          fixture = TestBed.createComponent(CustomItemsOverviewComponent);
          fixture.componentInstance.isTakeoffCreateCustomItemSliderOpened = true;
          fixture.detectChanges();
        });

        it('should set panel height and top position for create custom item slider so that it is displayed under the top navigation bar', () => {
          const createCustomItemSlider = fixture.debugElement
            .query(By.directive(TakeoffCreateCustomItemComponent))
            .injector.get(TakeoffCreateCustomItemComponent);

          expect(createCustomItemSlider.panelHeight).toEqual('calc(100% - 86px)');
          expect(createCustomItemSlider.panelTopPosition).toEqual('39px');
        });
    });

    describe('onCreateCustomItem', () => {
      it('should show create custom item slider when clicking create button from custom items grid', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        fixture.detectChanges();

        const customItemsGrid = fixture.debugElement
          .query(By.directive(CustomItemGridComponent))
          .injector.get(CustomItemGridComponent);
        customItemsGrid.createCustomItem.emit();
        fixture.detectChanges();

        const createCustomItemSlider = fixture.debugElement
          .query(By.directive(TakeoffCreateCustomItemComponent))
          .injector.get(TakeoffCreateCustomItemComponent);
        expect(createCustomItemSlider.isOpen).toBeTruthy();
      });

      it('should clear lineitem description unique error while creating a custom item', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        fixture.detectChanges();
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        spyOn(estimateTakeoffFacade, 'setIsLineItemDescriptionUniqueError');

        const customItemsGrid = fixture.debugElement
          .query(By.directive(CustomItemGridComponent))
          .injector.get(CustomItemGridComponent);
        customItemsGrid.createCustomItem.emit();
        fixture.detectChanges();

        expect(estimateTakeoffFacade.setIsLineItemDescriptionUniqueError).toHaveBeenCalledWith(false);
      });

      it('should emit open change while creating a custom item', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        spyOn(component.takeoffPanelOpenChange, 'emit');

        const customItemsGrid = fixture.debugElement
          .query(By.directive(CustomItemGridComponent))
          .injector.get(CustomItemGridComponent);
        customItemsGrid.createCustomItem.emit();
        fixture.detectChanges();

        expect(component.takeoffPanelOpenChange.emit).toHaveBeenCalledWith(true);
      });
    });

    describe('onCreateTakeoffPanelComponentReady', () => {
      it('should emit an event when create custom item component ready', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        const component = fixture.componentInstance;
        component.isTakeoffCreateCustomItemSliderOpened = true;
        fixture.detectChanges();
        spyOn(component.takeoffPanelComponentReady, 'emit');

        const createCustomItemSlider = fixture.debugElement
          .query(By.directive(TakeoffCreateCustomItemComponent))
          .injector.get(TakeoffCreateCustomItemComponent);
        createCustomItemSlider.componentReady.emit();

        expect(component.takeoffPanelComponentReady.emit).toHaveBeenCalled();
      });
    });

    describe('onCreateTakeoffQuantityCleared', () => {
      it('should emit an event when create custom item quantity cleared', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        const component = fixture.componentInstance;
        component.isTakeoffCreateCustomItemSliderOpened = true;
        fixture.detectChanges();
        spyOn(component.takeoffQuantityCleared, 'emit');

        const createCustomItemSlider = fixture.debugElement
          .query(By.directive(TakeoffCreateCustomItemComponent))
          .injector.get(TakeoffCreateCustomItemComponent);
        createCustomItemSlider.quantityCleared.emit();

        expect(component.takeoffQuantityCleared.emit).toHaveBeenCalled();
      });
    });

    describe('onCreateTakeoffMeasureTypeChanged', () => {
      it('should emit an event when create custom item measure type changed', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        const component = fixture.componentInstance;
        component.isTakeoffCreateCustomItemSliderOpened = true;
        fixture.detectChanges();
        spyOn(component.takeoffMeasureTypeChanged, 'emit');

        const createCustomItemSlider = fixture.debugElement
          .query(By.directive(TakeoffCreateCustomItemComponent))
          .injector.get(TakeoffCreateCustomItemComponent);
        createCustomItemSlider.measureTypeChanged.emit();

        expect(component.takeoffMeasureTypeChanged.emit).toHaveBeenCalled();
      });
    });

    describe('onCreateCustomItemCommitted', () => {
      it('should reload the custom items grid', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        fixture.componentInstance.isTakeoffCreateCustomItemSliderOpened = true;
        fixture.detectChanges();
        fixture.componentInstance.itemsDataSource = <any>{ reload: jasmine.createSpy('reload') };

        const createCustomItemSlider = fixture.debugElement
          .query(By.directive(TakeoffCreateCustomItemComponent))
          .injector.get(TakeoffCreateCustomItemComponent);
        createCustomItemSlider.takeoffCommitSuccess.emit();

        expect(fixture.componentInstance.itemsDataSource.reload).toHaveBeenCalled();
      });

      it('should emit an event while create custom item is committed', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        const component = fixture.componentInstance;
        component.isTakeoffCreateCustomItemSliderOpened = true;
        fixture.detectChanges();
        component.itemsDataSource = <any>{ reload: jasmine.createSpy('reload') };
        spyOn(component.takeoffCommitted, 'emit');

        const createCustomItemSlider = fixture.debugElement
          .query(By.directive(TakeoffCreateCustomItemComponent))
          .injector.get(TakeoffCreateCustomItemComponent);
        createCustomItemSlider.takeoffCommitSuccess.emit();

        expect(component.takeoffCommitted.emit).toHaveBeenCalled();
      });
    });

    describe('onCreateTakeoffItemCancelled', () => {
      it('should emit an event when create custom item is cancelled', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        const component = fixture.componentInstance;
        component.isTakeoffCreateCustomItemSliderOpened = true;
        fixture.detectChanges();
        spyOn(component.takeoffCancelled, 'emit');

        const createCustomItemSlider = fixture.debugElement
          .query(By.directive(TakeoffCreateCustomItemComponent))
          .injector.get(TakeoffCreateCustomItemComponent);
        createCustomItemSlider.takeoffCancelled.emit();

        expect(component.takeoffCancelled.emit).toHaveBeenCalled();
      });
    });

    describe('onCreateTakeoffItemOpenChange', () => {
      it('should deselect row when create custom item panel is closed', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        const component = fixture.componentInstance;
        component.isTakeoffCreateCustomItemSliderOpened = true;
        fixture.detectChanges();
        spyOn(component.shouldDeselectRow, 'next');

        const createCustomItemSlider = fixture.debugElement
          .query(By.directive(TakeoffCreateCustomItemComponent))
          .injector.get(TakeoffCreateCustomItemComponent);
        createCustomItemSlider.isOpenChange.emit(false);

        expect(component.shouldDeselectRow.next).toHaveBeenCalledWith(true);
      });

      it('should emit an event when create custom item panel open change', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        const component = fixture.componentInstance;
        component.isTakeoffCreateCustomItemSliderOpened = true;
        fixture.detectChanges();
        spyOn(component.takeoffPanelOpenChange, 'emit');

        const createCustomItemSlider = fixture.debugElement
          .query(By.directive(TakeoffCreateCustomItemComponent))
          .injector.get(TakeoffCreateCustomItemComponent);
        createCustomItemSlider.isOpenChange.emit(true);

        expect(component.takeoffPanelOpenChange.emit).toHaveBeenCalledWith(true);
      });
    });
  });

  describe('Takeoff existing custom item', () => {
    describe('Panel configuration', () => {
      let fixture: ComponentFixture<CustomItemsOverviewComponent>;

      beforeEach(() => {
        const stateService = TestBed.inject(StateService);

        fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        fixture.componentInstance.isTakeoffItemSliderOpened = true;
        fixture.detectChanges();
      });

      it('should set panel height and top position for takeoff custom item slider so that it is displayed under the top navigation bar', () => {
        const takeoffAddItemComponent = fixture.debugElement
          .query(By.directive(TakeoffAddItemComponent))
          .injector.get(TakeoffAddItemComponent);

        expect(takeoffAddItemComponent.panelHeight).toEqual('calc(100% - 86px)');
        expect(takeoffAddItemComponent.panelTopPosition).toEqual('39px');
      });
    });

    describe('onTakeoffPanelComponentReady', () => {
      it('should emit an event when takeoff custom item component ready', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        const component = fixture.componentInstance;
        component.isTakeoffItemSliderOpened = true;
        fixture.detectChanges();
        spyOn(component.takeoffPanelComponentReady, 'emit');

        const takeoffAddItemComponent = fixture.debugElement
          .query(By.directive(TakeoffAddItemComponent))
          .injector.get(TakeoffAddItemComponent);
        takeoffAddItemComponent.componentReady.emit();

        expect(component.takeoffPanelComponentReady.emit).toHaveBeenCalled();
      });
    });

    describe('onTakeoffQuantityCleared', () => {
      it('should emit an event when takeoff custom item quantity cleared', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        const component = fixture.componentInstance;
        component.isTakeoffItemSliderOpened = true;
        fixture.detectChanges();
        spyOn(component.takeoffQuantityCleared, 'emit');

        const takeoffAddItemComponent = fixture.debugElement
          .query(By.directive(TakeoffAddItemComponent))
          .injector.get(TakeoffAddItemComponent);
        takeoffAddItemComponent.quantityCleared.emit();

        expect(component.takeoffQuantityCleared.emit).toHaveBeenCalled();
      });
    });

    describe('onTakeoffMeasureTypeChanged', () => {
      it('should emit an event when takeoff custom item measure type changed', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        const component = fixture.componentInstance;
        component.isTakeoffItemSliderOpened = true;
        fixture.detectChanges();
        spyOn(component.takeoffMeasureTypeChanged, 'emit');

        const takeoffAddItemComponent = fixture.debugElement
          .query(By.directive(TakeoffAddItemComponent))
          .injector.get(TakeoffAddItemComponent);
        takeoffAddItemComponent.measureTypeChanged.emit();

        expect(component.takeoffMeasureTypeChanged.emit).toHaveBeenCalled();
      });
    });

    describe('onTakeoffCommitted', () => {
      it('should emit an event while takeoff custom item is committed', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        const component = fixture.componentInstance;
        component.isTakeoffItemSliderOpened = true;
        fixture.detectChanges();
        spyOn(component.takeoffCommitted, 'emit');

        const takeoffAddItemComponent = fixture.debugElement
          .query(By.directive(TakeoffAddItemComponent))
          .injector.get(TakeoffAddItemComponent);
        takeoffAddItemComponent.takeoffCommitted.emit();

        expect(component.takeoffCommitted.emit).toHaveBeenCalled();
      });
    });

    describe('onTakeoffCancelled', () => {
      it('should emit an event when takeoff custom item is cancelled', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        const component = fixture.componentInstance;
        component.isTakeoffItemSliderOpened = true;
        fixture.detectChanges();
        spyOn(component.takeoffCancelled, 'emit');

        const takeoffAddItemComponent = fixture.debugElement
          .query(By.directive(TakeoffAddItemComponent))
          .injector.get(TakeoffAddItemComponent);
        takeoffAddItemComponent.takeoffCancelled.emit();

        expect(component.takeoffCancelled.emit).toHaveBeenCalled();
      });
    });

    describe('onTakeoffPanelOpenChange', () => {
      it('should deselect row when create takeoff panel is closed', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        const component = fixture.componentInstance;
        component.isTakeoffItemSliderOpened = true;
        fixture.detectChanges();
        spyOn(component.shouldDeselectRow, 'next');

        const takeoffAddItemComponent = fixture.debugElement
          .query(By.directive(TakeoffAddItemComponent))
          .injector.get(TakeoffAddItemComponent);
        takeoffAddItemComponent.isOpenChange.emit(false);

        expect(component.shouldDeselectRow.next).toHaveBeenCalledWith(true);
      });

      it('should emit an event when create takeoff panel open change', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        const component = fixture.componentInstance;
        component.isTakeoffItemSliderOpened = true;
        fixture.detectChanges();
        spyOn(component.takeoffPanelOpenChange, 'emit');

        const takeoffAddItemComponent = fixture.debugElement
          .query(By.directive(TakeoffAddItemComponent))
          .injector.get(TakeoffAddItemComponent);
        takeoffAddItemComponent.isOpenChange.emit(true);

        expect(component.takeoffPanelOpenChange.emit).toHaveBeenCalledWith(true);
      });
    });
  });

  describe('onCustomItemSelected', () => {
    it("should show takeoff custom item slider while clicking custom items grid's takeoff button", () => {
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.detectChanges();

      const customItemsGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);
      customItemsGrid.takeoffSelectedCustomItem.emit(<EstimateLineItem>{ id: '1' });
      fixture.detectChanges();

      const takeoffAddItem = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      expect(takeoffAddItem.isOpen).toBeTruthy();
    });

    it('should set active drawing id and name to the selected lineitem', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedDrawing$ = of(<Drawing>{ id: 'Drawing 1', name: 'Drawing Name' });
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const setSelectedLineItemSpy = spyOn(estimateTakeoffFacade, 'setSelectedLineItem');
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.detectChanges();

      const customItemsGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);
      customItemsGrid.takeoffSelectedCustomItem.emit(<EstimateLineItem>{ id: '1' });

      expect(setSelectedLineItemSpy.calls.all()[0].args[0]).toEqual(
        jasmine.objectContaining({
          drawingId: 'Drawing 1',
          drawingName: 'Drawing Name',
        })
      );
    });

    it('should set estimate id as drawing id to the selected line item if active drawing is undefined', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const setSelectedLineItemSpy = spyOn(estimateTakeoffFacade, 'setSelectedLineItem');
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.detectChanges();

      fixture.componentInstance.selectedEstimateId = 'Estimate Id';
      const customItemsGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);
      customItemsGrid.takeoffSelectedCustomItem.emit(<EstimateLineItem>{ id: '1', estimateId: 'Estimate Id' });

      expect(setSelectedLineItemSpy.calls.all()[0].args[0]).toEqual(
        jasmine.objectContaining({
          drawingId: 'Estimate Id',
          drawingName: undefined,
        })
      );
    });

    it('should reset id of selected custom item grid row object and set to lineitem selected', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const setSelectedLineItemSpy = spyOn(estimateTakeoffFacade, 'setSelectedLineItem');
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.detectChanges();

      const customItemsGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);
      customItemsGrid.takeoffSelectedCustomItem.emit(<EstimateLineItem>{ id: '1', estimateId: 'Estimate Id' });

      expect(setSelectedLineItemSpy.calls.all()[0].args[0].id).not.toEqual('1');
    });

    it('should reset quantity of selected custom item grid row object and set to lineitem selected', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const setSelectedLineItemSpy = spyOn(estimateTakeoffFacade, 'setSelectedLineItem');
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.detectChanges();

      const customItemsGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);
      customItemsGrid.takeoffSelectedCustomItem.emit(<EstimateLineItem>{
        id: '1',
        quantity: 10,
        estimateId: 'Estimate Id',
      });

      expect(setSelectedLineItemSpy.calls.all()[0].args[0]).toEqual(
        jasmine.objectContaining({
          quantity: null,
        })
      );
    });

    it('should reset price total of selected custom item grid row object and set to lineitem selected', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const setSelectedLineItemSpy = spyOn(estimateTakeoffFacade, 'setSelectedLineItem');
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.detectChanges();

      const customItemsGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);
      customItemsGrid.takeoffSelectedCustomItem.emit(<EstimateLineItem>{
        id: '1',
        priceTotal: 10,
        estimateId: 'Estimate Id',
      });

      expect(setSelectedLineItemSpy.calls.all()[0].args[0]).toEqual(
        jasmine.objectContaining({
          priceTotal: 0,
        })
      );
    });

    it('should reset labor total of selected custom item grid row object and set to lineitem selected', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const setSelectedLineItemSpy = spyOn(estimateTakeoffFacade, 'setSelectedLineItem');
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.detectChanges();

      const customItemsGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);
      customItemsGrid.takeoffSelectedCustomItem.emit(<EstimateLineItem>{
        id: '1',
        laborTotal: 10,
        estimateId: 'Estimate Id',
      });

      expect(setSelectedLineItemSpy.calls.all()[0].args[0]).toEqual(
        jasmine.objectContaining({
          laborTotal: 0,
        })
      );
    });

    it('should reset wbs metadata of selected custom item grid row object and set to lineitem selected', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const setSelectedLineItemSpy = spyOn(estimateTakeoffFacade, 'setSelectedLineItem');
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.detectChanges();

      const customItemsGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);
      customItemsGrid.takeoffSelectedCustomItem.emit(<EstimateLineItem>{
        id: '1',
        wbsMetadata: {},
        estimateId: 'Estimate Id',
      });

      expect(setSelectedLineItemSpy.calls.all()[0].args[0]).toEqual(
        jasmine.objectContaining({
          wbsMetadata: null,
        })
      );
    });
  });

  describe('Setup Datasource', () => {
    let fixture: ComponentFixture<CustomItemsOverviewComponent>;
    let getDataSourceConfigurationSpy: jasmine.Spy<(
      dataSource: DataSource,
      requestOptions: RequestOptions
    ) => DataSource>;
    const dataSource = <any>{ reload: () => {} };
    let selectedEstimateIdSubject: BehaviorSubject<string>;
    let accessTokenSubject: BehaviorSubject<string>;

    beforeEach(() => {
      selectedEstimateIdSubject = new BehaviorSubject('estimate-id-1');
      accessTokenSubject = new BehaviorSubject('access-token-1');
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = selectedEstimateIdSubject.asObservable();
      stateService.accessToken$ = accessTokenSubject.asObservable();
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      getDataSourceConfigurationSpy = spyOn(estimateItemService, 'getDataSourceConfiguration');
      getDataSourceConfigurationSpy.and.returnValue(dataSource);
      fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.detectChanges();
    });

    it('should setup datasource by setting selected estimate id as filter options', () => {
      expect(getDataSourceConfigurationSpy.calls.all()[0].args[1].filterOptions.estimateId).toEqual('estimate-id-1');
    });

    it("should setup datasource by setting catalog as 'custom' in filter options", () => {
      expect(getDataSourceConfigurationSpy.calls.all()[0].args[1].filterOptions.catalog).toEqual(Catalog.Custom);
    });

    it('should setup datasource by setting authorization token in request option', () => {
      expect(getDataSourceConfigurationSpy.calls.all()[0].args[1].authorizationToken).toEqual('access-token-1');
    });

    it('shoule load datasource on custom items grid by given request options', () => {
      const customItemsGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);
      expect(customItemsGrid.dataSource).toEqual(dataSource);
    });
  });

  it('should refresh custom item grid when refreshCustomItemGrid() is called', () => {
    const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
    const component = fixture.componentInstance;
    const customItemGrid = fixture.debugElement
      .query(By.directive(CustomItemGridComponent))
      .injector.get(CustomItemGridComponent);
    customItemGrid.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };
    const gridSpy = spyOn(customItemGrid, 'refreshGrid');

    fixture.detectChanges();
    component.refreshCustomItemGrid();

    expect(gridSpy).toHaveBeenCalled();
  });

  describe('Replace custom item', () => {
    it('should refresh custom item grid and clear the row selection when onReplacementSuccess() is called', () => {
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      const component = fixture.componentInstance;
      const customItemGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);
      customItemGrid.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ clearRowSelection() {} } } };
      const clearRowSelectionSpy = spyOn(customItemGrid, 'clearRowSelection');
      const refreshCustomItemSpy = spyOn(component, 'refreshCustomItemGrid');

      fixture.detectChanges();
      component.onReplacementSuccess();

      expect(refreshCustomItemSpy).toHaveBeenCalled();
      expect(clearRowSelectionSpy).toHaveBeenCalled();
    });

    it('should open the replace item panel when there is a selection for replace', () => {
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      const component = fixture.componentInstance;
      const stateService = TestBed.inject(StateService);
      (stateService as any).featureReplaceLineItem$ = of(true);
      const customItemGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);

      // Act
      customItemGrid.replaceSelectedRowClicked.emit(<any>{ id: 'item-id' });
      fixture.detectChanges();

      const replacePanel = fixture.debugElement
        .query(By.directive(TakeoffReplaceItemComponent))
        .injector.get(TakeoffReplaceItemComponent);

      expect(replacePanel.isOpen).toBeTruthy();
      expect(component.isReplaceTakeoffPanelOpen).toBeTruthy();
    });

    it('should set id to null on the replace grouped custom items', () => {
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      const component = fixture.componentInstance;
      const stateService = TestBed.inject(StateService);
      (stateService as any).featureReplaceLineItem$ = of(true);
      const customItemGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);

      // Act
      customItemGrid.replaceSelectedRowClicked.emit(<any>{ id: ['item-id1', 'item-id2', 'item-id3'] });
      fixture.detectChanges();

      const replacePanel = fixture.debugElement
        .query(By.directive(TakeoffReplaceItemComponent))
        .injector.get(TakeoffReplaceItemComponent);

      expect(component.itemToReplace).toEqual(<any>{ id: null });
      expect(replacePanel.itemToReplace).toEqual(<any>{ id: null });
    });

    it('should set the item for replace on the replace custom item panel', () => {
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      const component = fixture.componentInstance;
      const stateService = TestBed.inject(StateService);
      (stateService as any).featureReplaceLineItem$ = of(true);
      const customItemGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);

      // Act
      customItemGrid.replaceSelectedRowClicked.emit(<any>{ description: 'item-description' });
      fixture.detectChanges();

      const replacePanel = fixture.debugElement
        .query(By.directive(TakeoffReplaceItemComponent))
        .injector.get(TakeoffReplaceItemComponent);

      expect(component.itemToReplace).toEqual(<any>{ description: 'item-description' });
      expect(replacePanel.itemToReplace).toEqual(<any>{ description: 'item-description' });
    });

    it('should clear the item for replace when the replace panel closes', () => {
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      const component = fixture.componentInstance;
      const customItemGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);

      // Act
      customItemGrid.replaceSelectedRowClicked.emit(<any>{ description: 'item-description' });
      fixture.detectChanges();

      const replacePanel = fixture.debugElement
        .query(By.directive(TakeoffReplaceItemComponent))
        .injector.get(TakeoffReplaceItemComponent);

      replacePanel.isOpenChange.emit(false);

      expect(component.itemToReplace).toBeUndefined();
    });

    it('should clear selection custom item grid when replace is success', () => {
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      const component = fixture.componentInstance;
      const customItemGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);
      customItemGrid.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };

      // Act
      customItemGrid.replaceSelectedRowClicked.emit(<any>{ description: 'item-description' });
      fixture.detectChanges();

      const replacePanel = fixture.debugElement
        .query(By.directive(TakeoffReplaceItemComponent))
        .injector.get(TakeoffReplaceItemComponent);
      const deselectSpy = spyOn(customItemGrid, 'clearRowSelection');
      const refreshCustomItemSpy = spyOn(component, 'refreshCustomItemGrid');
      replacePanel.replacementSuccess.emit();

      expect(deselectSpy).toHaveBeenCalled();
      expect(refreshCustomItemSpy).toHaveBeenCalled();
    });

    it('should refresh custom item grid when replace is success', () => {
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      const component = fixture.componentInstance;
      const customItemGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);
      customItemGrid.mepGrid = <any>{ dxGrid: <any>{ instance: <any>{ refresh() {} } } };

      // Act
      customItemGrid.replaceSelectedRowClicked.emit(<any>{ description: 'item-description' });
      fixture.detectChanges();

      const replacePanel = fixture.debugElement
        .query(By.directive(TakeoffReplaceItemComponent))
        .injector.get(TakeoffReplaceItemComponent);
      const refreshCustomItemSpy = spyOn(component, 'refreshCustomItemGrid');
      replacePanel.replacementSuccess.emit();

      expect(refreshCustomItemSpy).toHaveBeenCalled();
    });
  });
});
