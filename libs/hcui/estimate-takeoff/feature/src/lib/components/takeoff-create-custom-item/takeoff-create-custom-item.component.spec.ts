import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Catalog, Origin } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { PriceAndLaborComponent } from '@hcworkspace/hcui/shared/feature';
import {
  ItemCatalogDescriptionComponent,
  ItemDetailsComponent,
  ItemQuantityComponent,
  PricingLaborComponent,
  WorkBreakdownSelectionComponent,
} from '@hcworkspace/hcui/shared/ui';
import {
  ManageExtendedWbsComponent,
  ManageWorkBreakdownsComponent,
  WbsExtendedSelectionComponent,
} from '@hcworkspace/hcui/wbs/feature';
import { SliderPanelComponent, SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockProvider } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

import { TakeoffCreateCustomItemComponent } from './takeoff-create-custom-item.component';


describe('TakeoffCreateCustomItemComponent', () => {
  let component: TakeoffCreateCustomItemComponent;
  let fixture: ComponentFixture<TakeoffCreateCustomItemComponent>;

  beforeEach(
    waitForAsync(() => {
      const stateServiceStub = MockProvider(StateService, {
        selectedDrawing$: of(<any>{}),
        selectedEstimateId$: of(''),
        isManageWbsSliderOpened$: of(false),
        featureServerSideCalculations$: EMPTY,
        isCustomizeAssemblyEnabled$: of(false),
        contentViewType$: of(undefined),
        currencySymbol$: of(undefined),
        userId$: of(undefined),
        isFeatureProWbsEnabled$: of(false),
      });
      const estimateTakeoffFacadeStub = MockProvider(EstimateTakeoffFacade, {
        isLineItemDescriptionUniqueError$: EMPTY,
        isLineItemCreated$: of(false),
        isLineItemError$: of(false),
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, FormsModule, ReactiveFormsModule],
        declarations: [
          TakeoffCreateCustomItemComponent,
          SliderPanelTestDoubleComponent,
          MockComponent(ItemQuantityComponent),
          MockComponent(ItemCatalogDescriptionComponent),
          MockComponent(ItemDetailsComponent),
          MockComponent(PriceAndLaborComponent),
          MockComponent(PricingLaborComponent),
          MockComponent(WorkBreakdownSelectionComponent),
          MockComponent(WbsExtendedSelectionComponent),
          MockComponent(ManageWorkBreakdownsComponent),
          MockComponent(ManageExtendedWbsComponent),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          stateServiceStub,
          estimateTakeoffFacadeStub,
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Panel', () => {
    let sliderPanel: SliderPanelComponent;
    beforeEach(() => {
      sliderPanel = fixture.debugElement.query(By.directive(SliderPanelComponent)).injector.get(SliderPanelComponent);
    });

    describe('Configuration', () => {
      it('should set the panel height', () => {
        component.panelHeight = '100';
        fixture.detectChanges();

        expect(sliderPanel.panelHeight).toEqual('100');
      });

      it('should set the panel width', () => {
        expect(sliderPanel.panelWidth).toEqual('382');
      });

      it('should set the top position', () => {
        component.panelTopPosition = '20';
        fixture.detectChanges();

        expect(sliderPanel.panelTopPosition).toEqual('20');
      });

      it('should show the panel on the right', () => {
        expect(sliderPanel.slideDirection).toEqual('right');
      });

      it('should show the close button', () => {
        expect(sliderPanel.showCloseBtn).toBeTruthy();
      });

      it('should show a translated title', () => {
        const translocoService = TestBed.inject(TranslocoService);
        translocoService.translate = jasmine
          .createSpy('translate')
          .and.returnValue('')
          .withArgs('estimateTakeoff.customItem.customItemTitle', undefined, 'en')
          .and.returnValue('translated-title');

        const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
        fixture.componentInstance.isOpen = true;
        fixture.detectChanges();

        const panelTitle = fixture.debugElement.query(By.css('#customItemTitle')).nativeElement as HTMLHeadingElement;

        expect(panelTitle.textContent).toContain('translated-title');
      });
    });

    describe('Visibility', () => {
      it('should show the panel when input configured as open', () => {
        fixture.componentInstance.isOpen = true;
        fixture.detectChanges();

        expect(sliderPanel.isOpen).toBeTruthy();
      });

      it('should close the panel when input configured as NOT open', () => {
        fixture.componentInstance.isOpen = true;
        fixture.detectChanges();

        fixture.componentInstance.isOpen = false;
        fixture.detectChanges();

        expect(sliderPanel.isOpen).toBeFalsy();
      });

      it('should close the panel when slider panels close icon is clicked', () => {
        fixture.componentInstance.isOpen = true;
        fixture.detectChanges();

        const component = fixture.componentInstance;
        sliderPanel.close.emit();

        expect(component.isOpen).toBeFalsy();
      });

      it('should emit that the panel open state when changed', () => {
        const component = fixture.componentInstance;
        spyOn(component.isOpenChange, 'emit');

        sliderPanel.close.emit();

        expect(component.isOpenChange.emit).toHaveBeenCalledWith(false);
      });
    });
  });

  describe('Description', () => {
    it('should emit when the value is changed', () => {
      component.descriptionChanged.emit = jasmine.createSpy('emit');

      const catalogDescriptionComponent = fixture.debugElement
        .query(By.directive(ItemCatalogDescriptionComponent))
        .injector.get(ItemCatalogDescriptionComponent);

      catalogDescriptionComponent.itemDescriptionChanged.emit('description-changed');

      expect(component.descriptionChanged.emit).toHaveBeenCalled();
    });

    it('should show a description unique error message', () => {
      const takeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      takeoffFacade.isLineItemDescriptionUniqueError$ = of(true);

      const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();

      const catalogDescriptionComponent = fixture.debugElement
        .query(By.directive(ItemCatalogDescriptionComponent))
        .injector.get(ItemCatalogDescriptionComponent);

      expect(catalogDescriptionComponent.isLineItemDescriptionUniqueError).toBeTruthy();
    });
  });

  describe('Quantity', () => {
    it('should emit when cleared', () => {
      component.quantityCleared.emit = jasmine.createSpy('emit');

      const quantityComponent = fixture.debugElement
        .query(By.directive(ItemQuantityComponent))
        .injector.get(ItemQuantityComponent);

      quantityComponent.quantityCleared.emit();

      expect(component.quantityCleared.emit).toHaveBeenCalled();
    });
  });

  describe('Measure type', () => {
    it('should default the measure type to count', () => {
      expect(component.itemForm.get('measureType').value).toEqual('count');
    });

    it('should emit when the type is changed', () => {
      component.measureTypeChanged.emit = jasmine.createSpy('emit');
      component.itemForm = <any>{
        get: jasmine
          .createSpy('get')
          .withArgs('measureType')
          .and.returnValue({ setValue: () => {} }),
      };
      const quantityComponent = fixture.debugElement
        .query(By.directive(ItemQuantityComponent))
        .injector.get(ItemQuantityComponent);

      quantityComponent.measureTypeChanged.emit();

      expect(component.measureTypeChanged.emit).toHaveBeenCalled();
    });

    it('should update the form value when the type is changed', () => {
      component.measureTypeChanged.emit = jasmine.createSpy('emit');
      component.itemForm = <any>{
        get: jasmine
          .createSpy('get')
          .withArgs('measureType')
          .and.returnValue({ setValue: jasmine.createSpy('setValue') }),
      };
      const quantityComponent = fixture.debugElement
        .query(By.directive(ItemQuantityComponent))
        .injector.get(ItemQuantityComponent);

      quantityComponent.measureTypeChanged.emit('length');

      expect(component.itemForm.get('measureType').setValue).toHaveBeenCalledWith('length');
    });

    it('should set the measure type title', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jasmine
        .createSpy('translate')
        .and.returnValue('')
        .withArgs('estimateTakeoff.customItem.itemIs', undefined, 'en')
        .and.returnValue('translated-meature-type-title');

      const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();

      const quantityComponent = fixture.debugElement
        .query(By.directive(ItemQuantityComponent))
        .injector.get(ItemQuantityComponent);

      expect(quantityComponent.measureTypeTitle).toEqual('translated-meature-type-title');
    });
  });

  describe('PriceLabor', () => {
    let stateService: StateService;
    const setupFixture = () => {
      fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();
    };
    describe('Local calculations', () => {
      beforeEach(() => {
        stateService = TestBed.inject(StateService);
        stateService.featureServerSideCalculations$ = of(false);
      });

      const getPricingLaborComponent = () => {
        return fixture.debugElement.query(By.directive(PricingLaborComponent)).injector.get(PricingLaborComponent);
      };

      it('should be configured to display the correct currency symbol', () => {
        stateService.currencySymbol$ = of('$');
        setupFixture();

        const pricingLaborComponent = getPricingLaborComponent();

        expect(pricingLaborComponent.currencySymbol).toEqual('$');
      });

      it('should be configured to be editable', () => {
        setupFixture();

        const pricingLaborComponent = getPricingLaborComponent();

        expect(pricingLaborComponent.editable).toBeTruthy();
      });

      it('should recalculate when the quantity is changed', () => {
        setupFixture();

        const quantityComponent = fixture.debugElement
          .query(By.directive(ItemQuantityComponent))
          .injector.get(ItemQuantityComponent);

        const pricingLaborComponent = getPricingLaborComponent();
        const priceLaborQuantityBeforeEdit = pricingLaborComponent.priceLaborQuantity;

        quantityComponent.quantityEdited.emit(100);
        fixture.detectChanges();

        expect(pricingLaborComponent.priceLaborQuantity.quantity).toEqual(100);
        expect(pricingLaborComponent.priceLaborQuantity).not.toBe(priceLaborQuantityBeforeEdit);
      });
    });

    describe('Server calculations', () => {
      beforeEach(() => {
        stateService = TestBed.inject(StateService);
        stateService.featureServerSideCalculations$ = of(true);
      });

      const getPriceLaborComponent = () => {
        return fixture.debugElement.query(By.directive(PriceAndLaborComponent)).injector.get(PriceAndLaborComponent);
      };

      it('should be configured to display the correct currency symbol', () => {
        stateService.currencySymbol$ = of('$');
        setupFixture();

        const pricingLaborComponent = getPriceLaborComponent();

        expect(pricingLaborComponent.currencySymbol).toEqual('$');
      });

      it('should be configured to be editable', () => {
        setupFixture();

        const pricingLaborComponent = getPriceLaborComponent();

        expect(pricingLaborComponent.isEditable).toBeTruthy();
      });

      it('should recalculate when the quantity is changed', () => {
        setupFixture();

        const quantityComponent = fixture.debugElement
          .query(By.directive(ItemQuantityComponent))
          .injector.get(ItemQuantityComponent);

        const pricingLaborComponent = getPriceLaborComponent();
        const priceLaborQuantityBeforeEdit = pricingLaborComponent.priceLaborQuantity;

        quantityComponent.quantityEdited.emit(100);
        fixture.detectChanges();

        expect(pricingLaborComponent.priceLaborQuantity.quantity).toEqual(100);
        expect(pricingLaborComponent.priceLaborQuantity).not.toBe(priceLaborQuantityBeforeEdit);
      });
    });
  });

  describe('WBS', () => {
    const setupFixture = () => {
      fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      fixture.componentInstance.isOpen = true;
      fixture.detectChanges();
    };

    describe('Selection', () => {
      it('should show wbs selection dropdown when the user has a non-pro wbs license', () => {
        setupFixture();

        const wbsSelection = fixture.debugElement.query(By.directive(WorkBreakdownSelectionComponent));

        expect(wbsSelection).not.toBeNull();
      });

      it('should NOT show wbs selection dropdown when the user has a pro wbs license', () => {
        const stateService = TestBed.inject(StateService);
        stateService.isFeatureProWbsEnabled$ = of(true);

        setupFixture();

        const wbsSelection = fixture.debugElement.query(By.directive(WorkBreakdownSelectionComponent));

        expect(wbsSelection).toBeNull();
      });

      it('should show wbs extended selection dropdown when the user has pro wbs license', () => {
        const stateService = TestBed.inject(StateService);
        stateService.isFeatureProWbsEnabled$ = of(true);

        setupFixture();

        const wbsExtendedSelection = fixture.debugElement.query(By.directive(WbsExtendedSelectionComponent));

        expect(wbsExtendedSelection).not.toBeNull();
      });

      it('should NOT show wbs extended selection dropdown when the user has a non-pro wbs license', () => {
        const stateService = TestBed.inject(StateService);
        stateService.isFeatureProWbsEnabled$ = of(false);

        setupFixture();

        const wbsExtendedSelection = fixture.debugElement.query(By.directive(WbsExtendedSelectionComponent));

        expect(wbsExtendedSelection).toBeNull();
      });
    });

    describe('Management', () => {
      describe('Non-pro', () => {
        it('should show the manage wbs panel when the manage wbs slider state is open', () => {
          const stateService = TestBed.inject(StateService);
          stateService.isManageWbsSliderOpened$ = of(true);

          setupFixture();

          const manageWbs = fixture.debugElement
            .query(By.directive(ManageWorkBreakdownsComponent))
            .injector.get(ManageWorkBreakdownsComponent);

          expect(manageWbs.isSliderOpened).toBeTruthy();
        });

        it('should hide the manage wbs panel when the manage wbs slider state is closed', () => {
          const stateService = TestBed.inject(StateService);
          stateService.isManageWbsSliderOpened$ = of(false);

          setupFixture();

          const manageWbs = fixture.debugElement.query(By.directive(ManageWorkBreakdownsComponent));

          expect(manageWbs).toBeNull();
        });
      });

      describe('Pro', () => {
        it('should show the extended manage wbs panel when the manage wbs slider state is open', () => {
          const stateService = TestBed.inject(StateService);
          stateService.isFeatureProWbsEnabled$ = of(true);
          stateService.isManageWbsSliderOpened$ = of(true);
          setupFixture();

          const manageWbs = fixture.debugElement
            .query(By.directive(ManageExtendedWbsComponent))
            .injector.get(ManageExtendedWbsComponent);

          expect(manageWbs.isSliderOpened).toBeTruthy();
        });

        it('should hide the extendedmanage wbs panel when the manage wbs slider state is closed', () => {
          const stateService = TestBed.inject(StateService);
          stateService.isFeatureProWbsEnabled$ = of(true);
          stateService.isManageWbsSliderOpened$ = of(false);
          stateService.toggleManageWbsSlider = jasmine.createSpy('toggleManageWbsSlider');
          setupFixture();

          const manageWbs = fixture.debugElement.query(By.directive(ManageExtendedWbsComponent));

          expect(manageWbs).toBeNull();
        });
      });
    });
  });

  describe('Cancel takeoff', () => {
    const clickCancelButton = () => {
      const cancelButton = fixture.debugElement.query(By.css('#cancelButton')).nativeElement as HTMLButtonElement;
      cancelButton.click();
      fixture.detectChanges();
    };
    it('should emit that the takeoff was cancelled', () => {
      component.takeoffCancelled.emit = jasmine.createSpy('emit');
      clickCancelButton();

      expect(component.takeoffCancelled.emit).toHaveBeenCalled();
    });

    it('should reset the panel state', () => {
      component.itemQuantity.resetForm = jasmine.createSpy('resetForm');
      component.itemForm.reset = jasmine.createSpy('reset');
      component.showBusy = true;
      component.isSubmitted = true;

      clickCancelButton();

      expect(component.itemForm.reset).toHaveBeenCalled();
      expect(component.itemQuantity.resetForm).toHaveBeenCalled();
      expect(component.showBusy).toBeFalsy();
      expect(component.isSubmitted).toBeFalsy();
    });

    it('should close the panel', () => {
      clickCancelButton();

      expect(component.isOpen).toBeFalsy();
    });
  });

  describe('Commit Takeoff', () => {
    it('should disable the commit button when the quantity is empty', () => {
      const commitButton = fixture.debugElement.query(By.css('#submitButton')).nativeElement as HTMLButtonElement;

      expect(commitButton.disabled).toBeTruthy();
    });

    it('should enable the commit button when the quantity has a value', () => {
      const commitButton = fixture.debugElement.query(By.css('#submitButton')).nativeElement as HTMLButtonElement;
      spyOnProperty(component, 'quantityControl', 'get').and.returnValue({ value: 1 });
      fixture.detectChanges();

      expect(commitButton.disabled).toBeFalsy();
    });

    it('should not save takeoff when the form is invalid', () => {
      const facade = TestBed.inject(EstimateTakeoffFacade);
      facade.saveLineItem = jasmine.createSpy('saveLineItem');

      // Button click
      const commitButton = fixture.debugElement.query(By.css('#submitButton'));
      commitButton.nativeElement.click(new Event('click'));
      // Direct call
      component.onSubmit();

      expect(facade.saveLineItem).not.toHaveBeenCalled();
    });

    describe('Form Valid', () => {
      const setupFixture = () => {
        fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
        component = fixture.componentInstance;
        spyOnProperty(component, 'isSubmitDisabled', 'get').and.returnValue(false);
        fixture.detectChanges();
        spyOnProperty(component.itemForm, 'invalid', 'get').and.returnValue(false);
      };

      it('should commit takeoff using the current form values with Manual origin value and catalog "Custom" when isFeatureProWbsEnabled is false', () => {
        const stateService: StateService = TestBed.inject(StateService);
        stateService.isFeatureProWbsEnabled$ = of(false);
        const facade = TestBed.inject(EstimateTakeoffFacade);
        facade.saveLineItem = jasmine.createSpy('saveLineItem');

        setupFixture();

        component.itemForm = <any>{
          value: {
            sizeOne: '1',
            sizeTwo: '2',
            sizeThree: '3',
            catalogNumber: 'catalog',
            description: 'description',
            itemType: 'type',
            manufacturer: 'manufacturer',
            material: 'material',
            measureType: 'length',
          },
        };

        component.priceLaborQuantity = {
          labor: { labor: 1, totalLabor: 100 },
          price: { price: 2, totalPrice: 200 },
          priceLaborUnit: 1,
          quantity: 100,
          priceLaborUnitDisplayValue: '1',
        };

        // Button click
        const commitButton = fixture.debugElement.query(By.css('#submitButton'));
        commitButton.nativeElement.click(new Event('click'));

        expect(facade.saveLineItem).toHaveBeenCalledWith(
          jasmine.objectContaining({
            catalog: Catalog.Custom,
            sizeString: '1x2x3',
            sizes: ['1', '2', '3'],
            catalogNumber: 'catalog',
            itemDescription: 'description',
            itemType: 'type',
            manufacturer: 'manufacturer',
            material: 'material',
            measureType: 'length',
            discountMultiplier: 1,
            labor: 1,
            laborTotal: 100,
            netPrice: 2,
            origin: Origin.Manual,
            priceTotal: 200,
            unitPrice: 2,
            quantity: 100,
            priceLaborUnit: 1,
            priceLaborUnitDisplayValue: '1',
          }),
          jasmine.anything()
        );
      });

      it('should commit takeoff with the active drawing information when isFeatureProWbsEnabled is false', () => {
        const stateService = TestBed.inject(StateService);
        stateService.selectedDrawing$ = of(<any>{ id: 'drawing-id', name: 'drawing-name' });
        stateService.isFeatureProWbsEnabled$ = of(false);
        const facade = TestBed.inject(EstimateTakeoffFacade);
        facade.saveLineItem = jasmine.createSpy('saveLineItem');

        setupFixture();

        // Button click
        const commitButton = fixture.debugElement.query(By.css('#submitButton'));
        commitButton.nativeElement.click(new Event('click'));

        expect(facade.saveLineItem).toHaveBeenCalledWith(
          jasmine.objectContaining({
            drawingId: 'drawing-id',
            drawingName: 'drawing-name',
          }),
          jasmine.anything()
        );
      });

      it('should commit takeoff using the estimate id when isFeatureProWbsEnabled is false', () => {
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimateId$ = of('estimate-id');
        stateService.isFeatureProWbsEnabled$ = of(false);
        const facade = TestBed.inject(EstimateTakeoffFacade);
        facade.saveLineItem = jasmine.createSpy('saveLineItem');

        setupFixture();

        // Button click
        const commitButton = fixture.debugElement.query(By.css('#submitButton'));
        commitButton.nativeElement.click(new Event('click'));

        expect(facade.saveLineItem).toHaveBeenCalledWith(
          jasmine.objectContaining({
            estimateId: 'estimate-id',
            drawingId: 'estimate-id',
          }),
          jasmine.anything()
        );
      });

      it('should commit takeoff with the selected wbs node when isFeatureProWbsEnabled is false', () => {
        const stateService: StateService = TestBed.inject(StateService);
        stateService.isFeatureProWbsEnabled$ = of(false);
        const facade = TestBed.inject(EstimateTakeoffFacade);
        facade.saveLineItem = jasmine.createSpy('saveLineItem');

        setupFixture();

        component.itemForm = <any>{
          value: {
            workBreakdown: {
              id: 'node-id',
              treeId: 'tree-id',
              nodeName: 'node-name',
              forestId: 'forest-id',
            },
          },
        };

        // Button click
        const commitButton = fixture.debugElement.query(By.css('#submitButton'));
        commitButton.nativeElement.click(new Event('click'));

        expect(facade.saveLineItem).toHaveBeenCalledWith(
          jasmine.anything(),
          jasmine.objectContaining({
            id: 'node-id',
            treeId: 'tree-id',
            nodeName: 'node-name',
            forestId: 'forest-id',
          })
        );
      });

      it('should commit takeoff using the current form values and catalog "Custom" when isFeatureProWbsEnabled is true', () => {
        const stateService: StateService = TestBed.inject(StateService);
        stateService.isFeatureProWbsEnabled$ = of(true);
        const facade = TestBed.inject(EstimateTakeoffFacade);
        facade.buildLineItem = jasmine.createSpy('buildLineItem');

        setupFixture();

        component.itemForm = <any>{
          value: {
            sizeOne: '1',
            sizeTwo: '2',
            sizeThree: '3',
            catalogNumber: 'catalog',
            description: 'description',
            itemType: 'type',
            manufacturer: 'manufacturer',
            material: 'material',
            measureType: 'length',
          },
        };

        component.priceLaborQuantity = {
          labor: { labor: 1, totalLabor: 100 },
          price: { price: 2, totalPrice: 200 },
          priceLaborUnit: 1,
          quantity: 100,
          priceLaborUnitDisplayValue: '1',
        };

        // Button click
        const commitButton = fixture.debugElement.query(By.css('#submitButton'));
        commitButton.nativeElement.click(new Event('click'));

        expect(component.takeoffCommitSuccess.emit).toHaveBeenCalled();

        commitButton.nativeElement.click(new Event('click'));
        expect(facade.buildLineItem).toHaveBeenCalledWith(
          jasmine.objectContaining({
            catalog: Catalog.Custom,
            sizeString: '1x2x3',
            sizes: ['1', '2', '3'],
            catalogNumber: 'catalog',
            itemDescription: 'description',
            itemType: 'type',
            manufacturer: 'manufacturer',
            material: 'material',
            measureType: 'length',
            discountMultiplier: 1,
            labor: 1,
            laborTotal: 100,
            netPrice: 2,
            priceTotal: 200,
            unitPrice: 2,
            quantity: 100,
            priceLaborUnit: 1,
            priceLaborUnitDisplayValue: '1',
          }),
          jasmine.anything()
        );
      });

      it('should commit takeoff with the active drawing information when isFeatureProWbsEnabled is true', () => {
        const stateService = TestBed.inject(StateService);
        stateService.selectedDrawing$ = of(<any>{ id: 'drawing-id', name: 'drawing-name' });
        stateService.isFeatureProWbsEnabled$ = of(true);
        const facade = TestBed.inject(EstimateTakeoffFacade);
        facade.buildLineItem = jasmine.createSpy('buildLineItem');
        setupFixture();

        // Button click
        const commitButton = fixture.debugElement.query(By.css('#submitButton'));
        commitButton.nativeElement.click(new Event('click'));

        expect(facade.buildLineItem).toHaveBeenCalledWith(
          jasmine.objectContaining({
            drawingId: 'drawing-id',
            drawingName: 'drawing-name',
          }),
          jasmine.anything()
        );
      });

      it('should commit takeoff using the estimate id when isFeatureProWbsEnabled is true', () => {
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimateId$ = of('estimate-id');
        stateService.isFeatureProWbsEnabled$ = of(true);
        const facade = TestBed.inject(EstimateTakeoffFacade);
        facade.buildLineItem = jasmine.createSpy('buildLineItem');

        setupFixture();

        // Button click
        const commitButton = fixture.debugElement.query(By.css('#submitButton'));
        commitButton.nativeElement.click(new Event('click'));

        expect(facade.buildLineItem).toHaveBeenCalledWith(
          jasmine.objectContaining({
            estimateId: 'estimate-id',
            drawingId: 'estimate-id',
          }),
          jasmine.anything()
        );
      });

      it('should commit takeoff with the selected wbs nodes when isFeatureProWbsEnabled is true', () => {
        const stateService: StateService = TestBed.inject(StateService);
        stateService.isFeatureProWbsEnabled$ = of(true);
        const facade = TestBed.inject(EstimateTakeoffFacade);
        facade.buildLineItem = jasmine.createSpy('buildLineItem');

        setupFixture();

        const firstNode = {
          id: 'node-id2',
          treeId: 'tree-id2',
          nodeName: 'node-name2',
          forestId: 'forest-id',
          treeName: 'workBreakdown2',
        };
        const secondNode = {
          id: 'node-id3',
          treeId: 'tree-id3',
          nodeName: 'node-name3',
          forestId: 'forest-id',
          treeName: 'workBreakdown3',
        };

        component.itemForm = <any>{
          value: {
            workBreakdowns: {
              WorkBreakdown2: firstNode,
              WorkBreakdown3: secondNode,
            },
          },
        };

        // Button click
        const commitButton = fixture.debugElement.query(By.css('#submitButton'));
        commitButton.nativeElement.click(new Event('click'));

        const expectedWbsNodes = [firstNode, secondNode];

        expect(facade.buildLineItem).toHaveBeenCalledWith(
          jasmine.anything(),
          jasmine.objectContaining(expectedWbsNodes)
        );
      });

      it('should commit takeoff with empty wbs node list when wbs nodes are not selected and isFeatureProWbsEnabled is true', () => {
        const stateService: StateService = TestBed.inject(StateService);
        stateService.isFeatureProWbsEnabled$ = of(true);
        const facade = TestBed.inject(EstimateTakeoffFacade);
        facade.buildLineItem = jasmine.createSpy('buildLineItem');

        setupFixture();

        component.itemForm = <any>{
          value: {
            workBreakdowns: null,
          },
        };

        // Button click
        const commitButton = fixture.debugElement.query(By.css('#submitButton'));
        commitButton.nativeElement.click(new Event('click'));

        expect(facade.buildLineItem).toHaveBeenCalledWith(jasmine.anything(), jasmine.arrayContaining([]));
      });

      describe('Success', () => {
        beforeEach(() => {
          const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
          estimateTakeoffFacade.isLineItemCreated$ = of(true);
        });

        it('should emit the takeoff was committed successfully', () => {
          setupFixture();
          component.takeoffCommitSuccess.emit = jasmine.createSpy('emit');

          const commitButton = fixture.debugElement.query(By.css('#submitButton'));
          commitButton.nativeElement.click(new Event('click'));

          expect(component.takeoffCommitSuccess.emit).toHaveBeenCalled();
        });

        it('should reset the panel state', () => {
          setupFixture();
          component.itemQuantity.resetForm = jasmine.createSpy('resetForm');
          component.itemForm.reset = jasmine.createSpy('reset');
          component.showBusy = true;
          component.isSubmitted = true;

          const commitButton = fixture.debugElement.query(By.css('#submitButton'));
          commitButton.nativeElement.click(new Event('click'));

          expect(component.itemForm.reset).toHaveBeenCalled();
          expect(component.itemQuantity.resetForm).toHaveBeenCalled();
          expect(component.showBusy).toBeFalsy();
          expect(component.isSubmitted).toBeFalsy();
        });

        it('should close the panel', () => {
          setupFixture();
          component.isOpen = true;
          const commitButton = fixture.debugElement.query(By.css('#submitButton'));
          commitButton.nativeElement.click(new Event('click'));

          expect(component.isOpen).toBeFalsy();
        });
      });

      describe('Failure', () => {
        beforeEach(() => {
          const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
          estimateTakeoffFacade.isLineItemError$ = of(true);
        });

        it('should leave the panel open', () => {
          setupFixture();
          component.isOpen = true;
          const commitButton = fixture.debugElement.query(By.css('#submitButton'));
          commitButton.nativeElement.click(new Event('click'));

          expect(component.isOpen).toBeTruthy();
        });

        it('should hide the progress indicator', () => {
          setupFixture();
          component.showBusy = true;

          const commitButton = fixture.debugElement.query(By.css('#submitButton'));
          commitButton.nativeElement.click(new Event('click'));

          expect(component.showBusy).toBeFalsy();
        });

        it('should reset the submitted state', () => {
          setupFixture();
          component.showBusy = true;

          const commitButton = fixture.debugElement.query(By.css('#submitButton'));
          commitButton.nativeElement.click(new Event('click'));

          expect(component.isSubmitted).toBeFalsy();
        });

        it('should NOT clear the inputted form values', () => {
          setupFixture();
          component.itemQuantity.resetForm = jasmine.createSpy('resetForm');
          component.itemForm.reset = jasmine.createSpy('reset');

          const commitButton = fixture.debugElement.query(By.css('#submitButton'));
          commitButton.nativeElement.click(new Event('click'));

          expect(component.itemQuantity.resetForm).not.toHaveBeenCalled();
          expect(component.itemForm.reset).not.toHaveBeenCalled();
        });
      });
    });
  });
});
