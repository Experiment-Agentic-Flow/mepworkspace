import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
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
import { ManageExtendedWbsComponent, ManageWorkBreakdownsComponent } from '@hcworkspace/hcui/wbs/feature';
import { TakeoffAddItemComponent } from '../../components/takeoff-add-item/takeoff-add-item.component';
import { By } from '@angular/platform-browser';
import { Catalog, DiscriminatorIndustry, EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import DataSource from 'devextreme/data/data_source';
import { TakeoffCreateCustomItemComponent } from '../../components/takeoff-create-custom-item/takeoff-create-custom-item.component';

describe('CustomItemsOverviewComponent', () => {
  beforeEach(
    waitForAsync(() => {
      const stateServiceStub = MockService(StateService, {
        selectedEstimateId$: EMPTY,
        accessToken$: EMPTY,
        wbsLastCreatedNode$: EMPTY,
        lastUsedNode$: EMPTY,
        currencySymbol$: EMPTY,
        isEUContent$: EMPTY,
        estimateIndustry$: EMPTY,
        isSwissRegion$: EMPTY,
        featureServerSideCalculations$: EMPTY,
        selectedDrawing$: EMPTY,
        featureNewApplicationNavigation$: EMPTY,
        toggleManageWbsSlider: () => {},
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
          MockComponent(ManageWorkBreakdownsComponent),
          MockComponent(ManageExtendedWbsComponent)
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
          stateService.featureNewApplicationNavigation$ = of(true);

          fixture = TestBed.createComponent(CustomItemsOverviewComponent);
          fixture.componentInstance.isTakeoffCreateCustomItemSliderOpened = true;
          fixture.detectChanges();
        });

        it('should set panel height and top position for create custom item slider so that it is displayed under the top navigation bar', () => {
          const createCustomItemSlider = fixture.debugElement
            .query(By.directive(TakeoffCreateCustomItemComponent))
            .injector.get(TakeoffCreateCustomItemComponent);

          expect(createCustomItemSlider.panelHeight).toEqual('calc(100% - 87px)');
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
        spyOn(estimateTakeoffFacade, 'setIsAssemblyDescriptionUniqueError');
  
        const customItemsGrid = fixture.debugElement
          .query(By.directive(CustomItemGridComponent))
          .injector.get(CustomItemGridComponent);
        customItemsGrid.createCustomItem.emit();
        fixture.detectChanges();
  
        expect(estimateTakeoffFacade.setIsLineItemDescriptionUniqueError).toHaveBeenCalledWith(false);
        expect(estimateTakeoffFacade.setIsAssemblyDescriptionUniqueError).toHaveBeenCalledWith(false);
      });
    });

    describe('onCreateCustomItemCancelled', () => {
      it('should deselect row on custom items grid', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        fixture.componentInstance.isTakeoffCreateCustomItemSliderOpened = true;
        fixture.detectChanges();
  
        let emit;
        const customItemsGrid = fixture.debugElement
          .query(By.directive(CustomItemGridComponent))
          .injector.get(CustomItemGridComponent);
        customItemsGrid.deselectRow.subscribe((deselectRow) => (emit = deselectRow));
  
        const createCustomItemSlider = fixture.debugElement
          .query(By.directive(TakeoffCreateCustomItemComponent))
          .injector.get(TakeoffCreateCustomItemComponent);
        createCustomItemSlider.takeoffCancelled.emit();
        fixture.detectChanges();
  
        expect(emit).toBeTruthy();
      });
    });

    describe('onCreateCustomItemCommitted', () => {
      it('should reload the custom items grid', () => {
        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        fixture.componentInstance.isTakeoffCreateCustomItemSliderOpened = true;
        fixture.detectChanges();

        fixture.componentInstance.itemsDataSource = <any>{ reload:  jasmine.createSpy('reload') };
  
        const createCustomItemSlider = fixture.debugElement
          .query(By.directive(TakeoffCreateCustomItemComponent))
          .injector.get(TakeoffCreateCustomItemComponent);

        
        createCustomItemSlider.takeoffCommitSuccess.emit();
  
        expect(fixture.componentInstance.itemsDataSource.reload).toHaveBeenCalledWith();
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

      expect(setSelectedLineItemSpy.calls.all()[0].args[0]).toEqual(
        jasmine.objectContaining({
          id: null,
        })
      );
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

  describe('onTakeoffCustomItemCancelled', () => {
    it('should deselect row on custom items grid while cancel create custom item', () => {
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.componentInstance.isTakeoffItemSliderOpened = true;
      fixture.detectChanges();

      let emit;
      const customItemsGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);
      customItemsGrid.deselectRow.subscribe((deselectRow) => (emit = deselectRow));

      const takeoffAddItem = fixture.debugElement
        .query(By.directive(TakeoffAddItemComponent))
        .injector.get(TakeoffAddItemComponent);
      takeoffAddItem.takeoffCancelled.emit();
      fixture.detectChanges();

      expect(emit).toBeTruthy();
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
});
