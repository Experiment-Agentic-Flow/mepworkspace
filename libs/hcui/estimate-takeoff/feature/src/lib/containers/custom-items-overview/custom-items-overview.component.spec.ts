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
import { TakeoffAddCustomItemComponent } from '@hcworkspace/hcui/takeoff/ui';
import { CustomItemGridComponent } from '../../components/custom-item-grid/custom-item-grid.component';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ManageExtendedWbsComponent, ManageWorkBreakdownsComponent } from '@hcworkspace/hcui/wbs/feature';
import { TakeoffAddItemComponent } from '../../components/takeoff-add-item/takeoff-add-item.component';
import { By } from '@angular/platform-browser';
import { Catalog, DiscriminatorIndustry, EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import DataSource from 'devextreme/data/data_source';

describe('CustomItemsOverviewComponent', () => {
  beforeEach(
    waitForAsync(() => {
      const stateServiceStub = MockService(StateService, {
        selectedEstimateId$: EMPTY,
        accessToken$: EMPTY,
        wbsLastCreatedNode$: EMPTY,
        featureWBS$: EMPTY,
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
          MockComponent(TakeoffAddCustomItemComponent),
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

  describe('Component Observables Configuration', () => {
    describe('currencySymbol$', () => {
      it('should set currency symbol on create custom item slider', () => {
        const stateService = TestBed.inject(StateService);
        stateService.currencySymbol$ = of('$');

        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        fixture.detectChanges();

        const createCustomItemSlider = fixture.debugElement
          .query(By.directive(TakeoffAddCustomItemComponent))
          .injector.get(TakeoffAddCustomItemComponent);
        let emit: string;
        createCustomItemSlider.currencySymbol$.subscribe((currencySymbol) => (emit = currencySymbol));
        expect(emit).toEqual('$');
      });
    });

    describe('estimateIndustry$', () => {
      it('should set industry on create custom item slider', () => {
        const stateService = TestBed.inject(StateService);
        stateService.estimateIndustry$ = of(DiscriminatorIndustry.Electrical);

        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        fixture.detectChanges();

        const createCustomItemSlider = fixture.debugElement
          .query(By.directive(TakeoffAddCustomItemComponent))
          .injector.get(TakeoffAddCustomItemComponent);
        let emit: string;
        createCustomItemSlider.estimateIndustry$.subscribe((estimateIndustry) => (emit = estimateIndustry));
        expect(emit).toEqual(DiscriminatorIndustry.Electrical);
      });
    });

    describe('isEUContent$', () => {
      it('should create custom item as EU Content', () => {
        const stateService = TestBed.inject(StateService);
        stateService.isEUContent$ = of(true);

        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        fixture.detectChanges();

        const createCustomItemSlider = fixture.debugElement
          .query(By.directive(TakeoffAddCustomItemComponent))
          .injector.get(TakeoffAddCustomItemComponent);
        let emit: boolean;
        createCustomItemSlider.isEUContent$.subscribe((isEUContent) => (emit = isEUContent));
        expect(emit).toBeTruthy();
      });
    });

    describe('isSwissRegion$', () => {
      it('should create custom item for swiss region', () => {
        const stateService = TestBed.inject(StateService);
        stateService.isSwissRegion$ = of(true);

        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        fixture.detectChanges();

        const createCustomItemSlider = fixture.debugElement
          .query(By.directive(TakeoffAddCustomItemComponent))
          .injector.get(TakeoffAddCustomItemComponent);
        let emit: boolean;
        createCustomItemSlider.isSwissRegion$.subscribe((isSwissRegion) => (emit = isSwissRegion));
        expect(emit).toBeTruthy();
      });
    });

    describe('isLineItemDescriptionUniqueError$', () => {
      it('should show duplicate item description message on create custom slider', () => {
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.isLineItemDescriptionUniqueError$ = of(true);

        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        fixture.detectChanges();

        const createCustomItemSlider = fixture.debugElement
          .query(By.directive(TakeoffAddCustomItemComponent))
          .injector.get(TakeoffAddCustomItemComponent);
        expect(createCustomItemSlider.isLineItemDescriptionUniqueError).toBeTruthy();
      });
    });

    describe('isServerSideCalculationsFeatureFlagEnabled$', () => {
      it('should enable server side calculation on create custom slider', () => {
        const stateService = TestBed.inject(StateService);
        stateService.featureServerSideCalculations$ = of(true);

        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        fixture.detectChanges();

        const createCustomItemSlider = fixture.debugElement
          .query(By.directive(TakeoffAddCustomItemComponent))
          .injector.get(TakeoffAddCustomItemComponent);
        expect(createCustomItemSlider.isServerSideCalculationsEnabled).toBeTruthy();
      });
    });

    describe('isManageWbsSliderOpened$', () => {
      it('should open manage wbs slider to add/remove wbs on top of create custom slider', () => {
        const stateService = TestBed.inject(StateService);
        stateService.isManageWbsSliderOpened$ = of(true);

        const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
        fixture.componentInstance.isCreateCustomItemSliderOpened = true;
        fixture.detectChanges();

        const manageWbsSlider = fixture.debugElement
          .query(By.directive(ManageWorkBreakdownsComponent))
          .injector.get(ManageWorkBreakdownsComponent);
        expect(manageWbsSlider.isSliderOpened).toBeTruthy();
      });
    });

    describe('isNewApplicationNavigationEnabled$', () => {
      describe('New navigation enabled', () => {
        let fixture: ComponentFixture<CustomItemsOverviewComponent>;

        beforeEach(() => {
          const stateService = TestBed.inject(StateService);
          stateService.featureNewApplicationNavigation$ = of(true);

          fixture = TestBed.createComponent(CustomItemsOverviewComponent);
          fixture.detectChanges();
        });

        it('should set panel height and top position for create custom item slider', () => {
          const createCustomItemSlider = fixture.debugElement
            .query(By.directive(TakeoffAddCustomItemComponent))
            .injector.get(TakeoffAddCustomItemComponent);
          expect(createCustomItemSlider.panelHeight).toEqual('calc(100% - 133px)');
          expect(createCustomItemSlider.panelTopPosition).toEqual('85px');
        });

        it('should set panel height and top position for custom item takeoff slider', () => {
          fixture.componentInstance.isTakeoffItemSliderOpened = true;
          fixture.detectChanges();

          const customItemTakeoffSlider = fixture.debugElement
            .query(By.directive(TakeoffAddItemComponent))
            .injector.get(TakeoffAddItemComponent);
          expect(customItemTakeoffSlider.panelHeight).toEqual('calc(100% - 87px)');
          expect(customItemTakeoffSlider.panelTopPosition).toEqual('39px');
        });

        it('should set panel height and top position for manage wbs slider', () => {
          const manageWbsSlider = fixture.debugElement
            .query(By.directive(ManageWorkBreakdownsComponent))
            .injector.get(ManageWorkBreakdownsComponent);
          expect(manageWbsSlider.panelHeight).toEqual('calc(100% - 133px)');
          expect(manageWbsSlider.panelTopPosition).toEqual('85px');
        });
      });
      describe('New navigation is not enabled', () => {
        let fixture: ComponentFixture<CustomItemsOverviewComponent>;

        beforeEach(() => {
          const stateService = TestBed.inject(StateService);
          stateService.featureNewApplicationNavigation$ = of(false);

          fixture = TestBed.createComponent(CustomItemsOverviewComponent);
          fixture.detectChanges();
        });

        it('should set panel height and top position for create custom item slider', () => {
          const createCustomItemSlider = fixture.debugElement
            .query(By.directive(TakeoffAddCustomItemComponent))
            .injector.get(TakeoffAddCustomItemComponent);
          expect(createCustomItemSlider.panelHeight).toEqual('calc(100% - 143px)');
          expect(createCustomItemSlider.panelTopPosition).toEqual('95px');
        });

        it('should set panel height and top position for custom item takeoff slider', () => {
          fixture.componentInstance.isTakeoffItemSliderOpened = true;
          fixture.detectChanges();

          const customItemTakeoffSlider = fixture.debugElement
            .query(By.directive(TakeoffAddItemComponent))
            .injector.get(TakeoffAddItemComponent);
          expect(customItemTakeoffSlider.panelHeight).toEqual('calc(100% - 143px)');
          expect(customItemTakeoffSlider.panelTopPosition).toEqual('95px');
        });

        it('should set panel height and top position for manage wbs slider', () => {
          const manageWbsSlider = fixture.debugElement
            .query(By.directive(ManageWorkBreakdownsComponent))
            .injector.get(ManageWorkBreakdownsComponent);
          expect(manageWbsSlider.panelHeight).toEqual('calc(100% - 95px)');
          expect(manageWbsSlider.panelTopPosition).toEqual('95px');
        });
      });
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
        .query(By.directive(TakeoffAddCustomItemComponent))
        .injector.get(TakeoffAddCustomItemComponent);
      expect(createCustomItemSlider.isSliderOpen).toBeTruthy();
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

  describe('onCustomItemFormSubmit', () => {
    it('should display spinner on create custom item slider while submitting a create custom item', () => {
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.detectChanges();

      let createCustomItemSlider = fixture.debugElement
        .query(By.directive(TakeoffAddCustomItemComponent))
        .injector.get(TakeoffAddCustomItemComponent);
      createCustomItemSlider.formSubmitEvent.emit({
        estimateItem: <EstimateLineItem>{ id: '1' },
        node: <WbsNode>{ id: 'node1', nodeName: 'nodeName' },
      });
      fixture.detectChanges();

      createCustomItemSlider = fixture.debugElement
        .query(By.directive(TakeoffAddCustomItemComponent))
        .injector.get(TakeoffAddCustomItemComponent);
      expect(createCustomItemSlider.isSpinnerVisible).toBeTruthy();
    });

    it('should set active drawing id and name while submitting create custom item', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedDrawing$ = of(<Drawing>{ id: 'Drawing Id', name: 'Drawing Name' });
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const saveLineItemSpy = spyOn(estimateTakeoffFacade, 'saveLineItem');
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.detectChanges();

      const createCustomItemSlider = fixture.debugElement
        .query(By.directive(TakeoffAddCustomItemComponent))
        .injector.get(TakeoffAddCustomItemComponent);
      createCustomItemSlider.formSubmitEvent.emit({
        estimateItem: <EstimateLineItem>{ id: '1' },
        node: <WbsNode>{ id: 'node1', nodeName: 'nodeName' },
      });

      expect(saveLineItemSpy.calls.all()[0].args[0]).toEqual(
        jasmine.objectContaining({
          drawingId: 'Drawing Id',
          drawingName: 'Drawing Name',
        })
      );
    });

    it('should set estimate id as drawing id on create custom item object while submitting create custom item', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const saveLineItemSpy = spyOn(estimateTakeoffFacade, 'saveLineItem');
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.detectChanges();

      fixture.componentInstance.selectedEstimateId = 'Estimate Id';
      const createCustomItemSlider = fixture.debugElement
        .query(By.directive(TakeoffAddCustomItemComponent))
        .injector.get(TakeoffAddCustomItemComponent);
      createCustomItemSlider.formSubmitEvent.emit({
        estimateItem: <EstimateLineItem>{ id: '1' },
        node: <WbsNode>{ id: 'node1', nodeName: 'nodeName' },
      });

      expect(saveLineItemSpy.calls.all()[0].args[0]).toEqual(
        jasmine.objectContaining({
          drawingId: 'Estimate Id',
          drawingName: undefined,
        })
      );
    });

    it('should submit create custom item with selected wbs node', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const saveLineItemSpy = spyOn(estimateTakeoffFacade, 'saveLineItem');
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.detectChanges();

      fixture.componentInstance.featureWbs = true;
      const createCustomItemSlider = fixture.debugElement
        .query(By.directive(TakeoffAddCustomItemComponent))
        .injector.get(TakeoffAddCustomItemComponent);
      createCustomItemSlider.formSubmitEvent.emit({
        estimateItem: <EstimateLineItem>{ id: '1' },
        node: <WbsNode>{ id: 'node1', nodeName: 'nodeName' },
      });

      expect(saveLineItemSpy.calls.all()[0].args[1]).toEqual(
        jasmine.objectContaining({
          nodeName: 'nodeName',
          id: 'node1',
        })
      );
      expect(saveLineItemSpy.calls.all()[0].args[2]).toBeTruthy();
    });
  });

  describe('onCreateCustomItemCancelled', () => {
    it('should not show create custom item slider while cancel create custom item', () => {
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.detectChanges();

      let createCustomItemSlider = fixture.debugElement
        .query(By.directive(TakeoffAddCustomItemComponent))
        .injector.get(TakeoffAddCustomItemComponent);
      createCustomItemSlider.onCancelForm();
      fixture.detectChanges();

      createCustomItemSlider = fixture.debugElement
        .query(By.directive(TakeoffAddCustomItemComponent))
        .injector.get(TakeoffAddCustomItemComponent);
      expect(createCustomItemSlider.isSliderOpen).toBeFalsy();
    });

    it('should deselect row on custom items grid while cancel create custom item', () => {
      const fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.detectChanges();

      let emit;
      const customItemsGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);
      customItemsGrid.deselectRow.subscribe((deselectRow) => (emit = deselectRow));

      const createCustomItemSlider = fixture.debugElement
        .query(By.directive(TakeoffAddCustomItemComponent))
        .injector.get(TakeoffAddCustomItemComponent);
      createCustomItemSlider.formCanceled.emit();
      fixture.detectChanges();

      expect(emit).toBeTruthy();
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

  describe('isLineItemCreated', () => {
    let fixture: ComponentFixture<CustomItemsOverviewComponent>;
    let isLineItemCreatedSubject: BehaviorSubject<boolean>;

    beforeEach(() => {
      isLineItemCreatedSubject = new BehaviorSubject(false);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemCreated$ = isLineItemCreatedSubject.asObservable();
      fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.detectChanges();
      fixture.componentInstance.itemsDataSource = <any>{
        reload: jasmine.createSpy('relaod'),
      };
    });

    it('should reload the datasource after custom item successfully added', () => {
      isLineItemCreatedSubject.next(true);
      expect(fixture.componentInstance.itemsDataSource.reload).toHaveBeenCalled();
    });

    it('should set custom item as submitted after custom item successfully added', () => {
      fixture.componentInstance.isCustomItemSubmitted = false;
      isLineItemCreatedSubject.next(true);
      fixture.detectChanges();

      const createCustomItemSlider = fixture.debugElement
        .query(By.directive(TakeoffAddCustomItemComponent))
        .injector.get(TakeoffAddCustomItemComponent);
      expect(createCustomItemSlider.isFormSubmitted).toBeTruthy();
    });

    it('should not show create custom item slider spinner after custom item successfully added', () => {
      fixture.componentInstance.isCustomItemSpinnerVisible = true;
      isLineItemCreatedSubject.next(true);
      fixture.detectChanges();

      const createCustomItemSlider = fixture.debugElement
        .query(By.directive(TakeoffAddCustomItemComponent))
        .injector.get(TakeoffAddCustomItemComponent);
      expect(createCustomItemSlider.isSpinnerVisible).toBeFalsy();
    });

    it('should hide create custom item slider after custom item successfully added', () => {
      fixture.componentInstance.isCreateCustomItemSliderOpened = true;
      isLineItemCreatedSubject.next(true);
      fixture.detectChanges();

      const createCustomItemSlider = fixture.debugElement
        .query(By.directive(TakeoffAddCustomItemComponent))
        .injector.get(TakeoffAddCustomItemComponent);
      expect(createCustomItemSlider.isSliderOpen).toBeFalsy();
    });

    it('should deselect row of custom items grid after custom item successfully added', () => {
      isLineItemCreatedSubject.next(true);
      fixture.detectChanges();

      const customItemsGrid = fixture.debugElement
        .query(By.directive(CustomItemGridComponent))
        .injector.get(CustomItemGridComponent);
      let emit: boolean;
      customItemsGrid.deselectRow.subscribe((deselectRow) => (emit = deselectRow));
      expect(emit).toEqual(true);
    });

    it('should stop the lineitem created stream after component destroyed', () => {
      fixture.componentInstance.isCustomItemSubmitted = false;
      fixture.componentInstance.isCustomItemSpinnerVisible = true;
      fixture.componentInstance.isCreateCustomItemSliderOpened = true;

      fixture.destroy();
      isLineItemCreatedSubject.next(true);

      expect(fixture.componentInstance.itemsDataSource.reload).not.toHaveBeenCalled();
      expect(fixture.componentInstance.isCustomItemSubmitted).toBeFalsy();
      expect(fixture.componentInstance.isCustomItemSpinnerVisible).toBeTruthy();
      expect(fixture.componentInstance.isCreateCustomItemSliderOpened).toBeTruthy();
    });
  });

  describe('isLineItemError', () => {
    let fixture: ComponentFixture<CustomItemsOverviewComponent>;
    let isLineItemErrorSubject: BehaviorSubject<boolean>;

    beforeEach(() => {
      isLineItemErrorSubject = new BehaviorSubject(false);
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemError$ = isLineItemErrorSubject.asObservable();
      fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.detectChanges();
      fixture.componentInstance.itemsDataSource = <any>{
        reload: jasmine.createSpy('relaod'),
      };
    });

    it('should not set custom item as submitted if error occured while adding custom item', () => {
      fixture.componentInstance.isCustomItemSubmitted = true;
      isLineItemErrorSubject.next(true);
      fixture.detectChanges();

      const createCustomItemSlider = fixture.debugElement
        .query(By.directive(TakeoffAddCustomItemComponent))
        .injector.get(TakeoffAddCustomItemComponent);
      expect(createCustomItemSlider.isFormSubmitted).toBeFalsy();
    });

    it('should not show create custom item slider spinner if error occured while adding custom item', () => {
      fixture.componentInstance.isCustomItemSpinnerVisible = true;
      isLineItemErrorSubject.next(true);
      fixture.detectChanges();

      const createCustomItemSlider = fixture.debugElement
        .query(By.directive(TakeoffAddCustomItemComponent))
        .injector.get(TakeoffAddCustomItemComponent);
      expect(createCustomItemSlider.isSpinnerVisible).toBeFalsy();
    });

    it('should stop the lineitem error stream after component destroyed', () => {
      fixture.componentInstance.isCustomItemSubmitted = true;
      fixture.componentInstance.isCustomItemSpinnerVisible = true;

      fixture.destroy();
      isLineItemErrorSubject.next(true);

      expect(fixture.componentInstance.isCustomItemSubmitted).toBeTruthy();
      expect(fixture.componentInstance.isCustomItemSpinnerVisible).toBeTruthy();
    });
  });

  describe('featureWBS', () => {
    let fixture: ComponentFixture<CustomItemsOverviewComponent>;
    let featureWBSSubject: Subject<boolean>;

    beforeEach(() => {
      featureWBSSubject = new Subject();
      const stateService = TestBed.inject(StateService);
      stateService.featureWBS$ = featureWBSSubject.asObservable();
      stateService.customerWbsNodes$ = of([<WbsNode>{ id: 'nodeId-1' }, <WbsNode>{ id: 'nodeId-2' }]);
      stateService.lastUsedNode$ = of(<WbsNode>{ id: 'nodeId-1' });
      fixture = TestBed.createComponent(CustomItemsOverviewComponent);
      fixture.detectChanges();
      fixture.componentInstance.itemsDataSource = <any>{
        reload: jasmine.createSpy('relaod'),
      };
    });

    it('should load the wbs details to the create custom item slider if wbs feature is enabled', () => {
      featureWBSSubject.next(true);
      fixture.detectChanges();

      const createCustomItemSlider = fixture.debugElement
        .query(By.directive(TakeoffAddCustomItemComponent))
        .injector.get(TakeoffAddCustomItemComponent);
      let emit: WbsNode[];
      createCustomItemSlider.wbsNodes$.subscribe((wbsNodes) => (emit = wbsNodes));
      expect(emit).toEqual([<WbsNode>{ id: 'nodeId-1' }, <WbsNode>{ id: 'nodeId-2' }]);
      expect(createCustomItemSlider.selectedWbsNode).toEqual(<WbsNode>{ id: 'nodeId-1' });
    });

    it('should not load the wbs details to the create custom item slider if wbs feature is not enabled', () => {
      featureWBSSubject.next(false);
      fixture.detectChanges();

      const createCustomItemSlider = fixture.debugElement
        .query(By.directive(TakeoffAddCustomItemComponent))
        .injector.get(TakeoffAddCustomItemComponent);
      let emit: WbsNode[];
      createCustomItemSlider.wbsNodes$.subscribe((wbsNodes) => (emit = wbsNodes));
      expect(emit).toBeUndefined();
      expect(createCustomItemSlider.selectedWbsNode).toBeNull();
    });

    it('should take feature wbs value only one from the stream', () => {
      featureWBSSubject.next(false);
      fixture.detectChanges();

      featureWBSSubject.next(true);
      fixture.detectChanges();

      const createCustomItemSlider = fixture.debugElement
        .query(By.directive(TakeoffAddCustomItemComponent))
        .injector.get(TakeoffAddCustomItemComponent);
      let emit: WbsNode[];
      createCustomItemSlider.wbsNodes$.subscribe((wbsNodes) => (emit = wbsNodes));
      expect(emit).toBeUndefined();
      expect(createCustomItemSlider.selectedWbsNode).toBeNull();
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

    it('should stop the stream for setting up datasource after component is destroyed', () => {
      fixture.destroy();

      selectedEstimateIdSubject.next('estimate-id-2');

      const createCustomItemSlider = fixture.debugElement
        .query(By.directive(TakeoffAddCustomItemComponent))
        .injector.get(TakeoffAddCustomItemComponent);
      expect(createCustomItemSlider.selectedEstimateId).toEqual('estimate-id-1');
    });
  });
});
