import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { PriceAndLaborComponent } from '@hcworkspace/hcui/shared/feature';
import {
  ItemCatalogDescriptionComponent,
  ItemDetailsComponent,
  ItemQuantityComponent,
  PricingLaborComponent,
} from '@hcworkspace/hcui/shared/ui';
import { ManageExtendedWbsComponent, WbsExtendedSelectionComponent } from '@hcworkspace/hcui/wbs/feature';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockProvider } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

import { TakeoffCreateCustomItemComponent } from './takeoff-create-custom-item.component';
import {
  SliderPanelComponent,
  SliderPanelTestDoubleComponent,
} from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { ToggleButtonComponent } from '@hcworkspace/shared/legacy/ui';
import { TakeoffWbsBuilderService } from '../../services/takeoff-wbs-builder.service';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('TakeoffCreateCustomItemComponent', () => {
  let component: TakeoffCreateCustomItemComponent;
  let fixture: ComponentFixture<TakeoffCreateCustomItemComponent>;
  let splitPriceAndLaborUnitEnabledSubject: BehaviorSubject<boolean>;

  beforeEach(
    waitForAsync(() => {
      splitPriceAndLaborUnitEnabledSubject = new BehaviorSubject(false);
      const stateServiceStub = MockProvider(StateService, {
        selectedDrawing$: of(<any>{}),
        selectedEstimateId$: of(''),
        featureServerSideCalculations$: EMPTY,
        contentViewType$: of(undefined),
        currencySymbol$: of(undefined),
        userId$: of(undefined),
        userName$: of(undefined),
        get isAutomaticFittingsEnabled$() {
          return of(false);
        },
        isDevAddTakeoffSagaEnabled$: of(false),
        currentAnnotation$: of(),
        splitPriceAndLaborUnitEnabled$: splitPriceAndLaborUnitEnabledSubject.asObservable(),
        saveTakeoff() {},
        initializeGraphicalTakeoffStateForSaga() {}
      });
      const estimateTakeoffFacadeStub = MockProvider(EstimateTakeoffFacade, {
        isLineItemDescriptionUniqueError$: EMPTY,
        isLineItemCreated$: of(false),
        isLineItemError$: of(false),
        selectedLineItem$: EMPTY,
        get isAutoFittingsToggled$() {
          return of(false);
        },
        retryStateForSagaTakeoff() {},
        initializeStateForSagaTakeoff() {}
      });
      const takeoffWbsBuilderServiceStub = MockProvider(TakeoffWbsBuilderService, {
        setWbsPropertiesForLineItem: () => {},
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
          MockComponent(WbsExtendedSelectionComponent),
          MockComponent(ManageExtendedWbsComponent),
          MockComponent(ToggleButtonComponent),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          stateServiceStub,
          estimateTakeoffFacadeStub,
          takeoffWbsBuilderServiceStub,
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

    it('should set the measureType with the value from Form when the quantity is cleared', () => {
      const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      spyOn(component.quantityCleared, 'emit');
      component.onQuantityCleared();
      fixture.detectChanges();

      expect(component.measureType).toEqual(component.itemForm.value.measureType);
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

      expect(component.measureType).toEqual(ItemMeasureType.Length);
      expect(component.itemForm.get('measureType').setValue).toHaveBeenCalledWith(component.measureType);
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

    it('should set measureTypeSubject when the type is changed', () => {
      component.measureTypeSubject.next = jasmine.createSpy('next');
      component.itemForm = <any>{
        get: jasmine
          .createSpy('get')
          .withArgs('measureType')
          .and.returnValue({ setValue: () => {} }),
      };

      const quantityComponent = fixture.debugElement
        .query(By.directive(ItemQuantityComponent))
        .injector.get(ItemQuantityComponent);

      const expectedMeasureType = ItemMeasureType.Length;
      quantityComponent.measureTypeChanged.emit(expectedMeasureType);

      expect(component.measureTypeSubject.next).toHaveBeenCalledWith(expectedMeasureType);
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
      it('should show wbs extended selection dropdown', () => {
        setupFixture();

        const wbsExtendedSelection = fixture.debugElement.query(By.directive(WbsExtendedSelectionComponent));

        expect(wbsExtendedSelection).not.toBeNull();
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
      spyOnProperty(component, 'quantityControl', 'get').and.returnValue({ value: 1 } as any);
      fixture.detectChanges();

      expect(commitButton.disabled).toBeFalsy();
    });

    describe('Form Valid', () => {
      const setupFixture = () => {
        fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
        component = fixture.componentInstance;
        spyOnProperty(component, 'isSubmitDisabled', 'get').and.returnValue(false);
        fixture.detectChanges();
        spyOnProperty(component.itemForm, 'invalid', 'get').and.returnValue(false);
      };

      it('should commit takeoff using the current form values and catalog "Custom", with combined price & labor units', () => {
        const facade = TestBed.inject(EstimateTakeoffFacade);
        facade.createLineItem = jasmine.createSpy('createLineItem');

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
          priceUnit: 1,
          laborUnit: 1,
          quantity: 100,
          priceLaborUnitDisplayValue: '1',
        };

        // Button click
        const commitButton = fixture.debugElement.query(By.css('#submitButton'));
        commitButton.nativeElement.click(new Event('click'));

        expect(facade.createLineItem).toHaveBeenCalledWith(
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
          })
        );
      });

      it('should commit takeoff using the current form values and catalog "Custom", with split price & labor units', () => {
        splitPriceAndLaborUnitEnabledSubject.next(true);

        const facade = TestBed.inject(EstimateTakeoffFacade);
        facade.createLineItem = jasmine.createSpy('createLineItem');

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
          priceLaborUnit: 0,
          priceUnit: 1,
          laborUnit: 1,
          quantity: 100,
          priceLaborUnitDisplayValue: '',
        };

        // Button click
        const commitButton = fixture.debugElement.query(By.css('#submitButton'));
        commitButton.nativeElement.click(new Event('click'));

        expect(facade.createLineItem).toHaveBeenCalledWith(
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
            priceLaborUnit: 0,
            priceLaborUnitDisplayValue: '',
          })
        );
      });

      it('should commit takeoff with the active drawing information', () => {
        const stateService = TestBed.inject(StateService);
        stateService.selectedDrawing$ = of(<any>{ id: 'drawing-id', name: 'drawing-name' });
        const facade = TestBed.inject(EstimateTakeoffFacade);
        facade.createLineItem = jasmine.createSpy('createLineItem');
        setupFixture();

        // Button click
        const commitButton = fixture.debugElement.query(By.css('#submitButton'));
        commitButton.nativeElement.click(new Event('click'));

        expect(facade.createLineItem).toHaveBeenCalledWith(
          jasmine.objectContaining({
            drawingId: 'drawing-id',
            drawingName: 'drawing-name',
          })
        );
      });

      it('should commit takeoff using the estimate id', () => {
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimateId$ = of('estimate-id');
        const facade = TestBed.inject(EstimateTakeoffFacade);
        facade.createLineItem = jasmine.createSpy('createLineItem');

        setupFixture();

        // Button click
        const commitButton = fixture.debugElement.query(By.css('#submitButton'));
        commitButton.nativeElement.click(new Event('click'));

        expect(facade.createLineItem).toHaveBeenCalledWith(
          jasmine.objectContaining({
            estimateId: 'estimate-id',
            drawingId: 'estimate-id',
          })
        );
      });

      ['annotationGroupId', null].forEach((annotationGroupId) => {
        it(`onSubmit() should call takeoffCommitSuccess with shouldSaveAnnotation on true when isDevAddTakeoffSagaEnabled and generateAutomaticFittings are false and annotationGroupId is ${annotationGroupId}`, () => {
          const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
          spyOnProperty(estimateTakeoffFacade, 'isAutoFittingsToggled$').and.returnValue(of(false));
          estimateTakeoffFacade.isLineItemCreated$ = of(true);

          setupFixture();

          component.annotationGroupId = annotationGroupId;
          component.isDevAddTakeoffSagaEnabled = false;

          spyOn(component.takeoffCommitSuccess, 'emit');

          const commitButton = fixture.debugElement.query(By.css('#submitButton'));
          commitButton.nativeElement.click(new Event('click'));

          expect(component.takeoffCommitSuccess.emit).toHaveBeenCalledWith({ shouldSaveAnnotation: true });
        });
      });

      it('should call generateAutoFittingsWithLineItems when generateAutomaticFittings is true and current line item has annotations', () => {
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.generateAutoFittingsWithLineItems = jasmine.createSpy(
          'generateAutoFittingsWithLineItems'
        );
        spyOnProperty(estimateTakeoffFacade, 'isAutoFittingsToggled$').and.returnValue(of(true));

        const stateService = TestBed.inject(StateService);
        spyOnProperty(stateService, 'isAutomaticFittingsEnabled$').and.returnValue(of(true));
        stateService.selectedDrawing$ = of(<any>{ id: '100', estimateId: '200' });

        const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
        const component = fixture.componentInstance;
        spyOnProperty(component, 'isSubmitDisabled', 'get').and.returnValue(false);
        component.measureTypeValue$ = of(ItemMeasureType.Length);
        component.showAutomaticFittings = true;
        component.annotationGroupId = 'annotationGroupId';
        fixture.detectChanges();

        spyOnProperty(component.itemForm, 'invalid', 'get').and.returnValue(false);
        component.measureType = ItemMeasureType.Length;
        fixture.detectChanges();

        const commitButton = fixture.debugElement.query(By.css('#submitButton'));
        commitButton.nativeElement.click(new Event('click'));

        expect(estimateTakeoffFacade.generateAutoFittingsWithLineItems).toHaveBeenCalled();
      });

      it('should call setWbsPropertiesForLineItem with the selected wbs nodes', () => {
        const takeoffWbsService = TestBed.inject(TakeoffWbsBuilderService);
        takeoffWbsService.setWbsPropertiesForLineItem = jasmine.createSpy('setWbsPropertiesForLineItem');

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

        expect(takeoffWbsService.setWbsPropertiesForLineItem).toHaveBeenCalledWith(
          jasmine.anything(),
          jasmine.objectContaining(expectedWbsNodes)
        );
      });

      it('should call setWbsPropertiesForLineItem with empty wbs node list when wbs nodes are not selected', () => {
        const takeoffWbsService = TestBed.inject(TakeoffWbsBuilderService);
        takeoffWbsService.setWbsPropertiesForLineItem = jasmine.createSpy('setWbsPropertiesForLineItem');

        setupFixture();

        component.itemForm = <any>{
          value: {
            workBreakdowns: null,
          },
        };

        // Button click
        const commitButton = fixture.debugElement.query(By.css('#submitButton'));
        commitButton.nativeElement.click(new Event('click'));

        expect(takeoffWbsService.setWbsPropertiesForLineItem).toHaveBeenCalledWith(
          jasmine.anything(),
          jasmine.arrayContaining([])
        );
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
          component.isOpen = true;
          component.showBusy = true;

          const commitButton = fixture.debugElement.query(By.css('#submitButton'));
          commitButton.nativeElement.click(new Event('click'));

          expect(component.showBusy).toBeFalsy();
        });

        it('should reset the submitted state', () => {
          setupFixture();
          component.isOpen = true;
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

  it('setAutoFittingsToggleValue() should call setIsAutoFittingsToggled from EstimateTakeoffFacade', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const setIsAutomaticFittingsSpy = spyOn(estimateTakeoffFacade, 'setIsAutoFittingsToggled');

    const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.setAutoFittingsToggleValue(true);

    expect(setIsAutomaticFittingsSpy).toHaveBeenCalledWith(true);
  });

  describe('automatic fittings toggle flags', () => {
    it('should set isAutoFittingsToggleVisible$ when isAutomaticFittingsEnabled$ and measureTypeValue$ observables emit', () => {
      const expectedToggleVisibility = true;
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'isAutomaticFittingsEnabled$').and.returnValue(of(expectedToggleVisibility));

      const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      const component = fixture.componentInstance;
      stateService.selectedDrawing$ = of(<any>{ id: '100', estimateId: '200' });
      component.showAutomaticFittings = expectedToggleVisibility;
      component.measureTypeValue$ = of(ItemMeasureType.Length);
      fixture.detectChanges();

      const emits = [];
      component.isAutoFittingsToggleVisible$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(expectedToggleVisibility);
    });

    it('should set isAutoFittingsToggled$ with isAutoFittingsToggled$ from EstimateTakeoffFacade', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      spyOnProperty(estimateTakeoffFacade, 'isAutoFittingsToggled$').and.returnValue(of(true));

      const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const emits = [];
      component.isAutoFittingsToggled$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(true);
    });

    it('should set generateAutomaticFittings to true when isAutoFittingsToggleVisible$ and isAutoFittingsToggled$ emit true', () => {
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'isAutomaticFittingsEnabled$').and.returnValue(of(true));

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      spyOnProperty(estimateTakeoffFacade, 'isAutoFittingsToggled$').and.returnValue(of(true));

      const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      const component = fixture.componentInstance;
      stateService.selectedDrawing$ = of(<any>{ id: '100', estimateId: '200' });
      component.showAutomaticFittings = true;
      component.measureTypeValue$ = of(ItemMeasureType.Length);

      fixture.detectChanges();

      expect(component.generateAutomaticFittings).toEqual(true);
    });
    [
      { isAutoFittingsToggleVisible: true, isAutoFittingsToggled: false },
      { isAutoFittingsToggleVisible: false, isAutoFittingsToggled: true },
    ].forEach((testData) => {
      it('should set generateAutomaticFittings to false when isAutoFittingsToggleVisible$ or isAutoFittingsToggled$ emit false', () => {
        const stateService = TestBed.inject(StateService);
        spyOnProperty(stateService, 'isAutomaticFittingsEnabled$').and.returnValue(
          of(testData.isAutoFittingsToggleVisible)
        );

        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        spyOnProperty(estimateTakeoffFacade, 'isAutoFittingsToggled$').and.returnValue(
          of(testData.isAutoFittingsToggled)
        );

        const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
        const component = fixture.componentInstance;
        component.showAutomaticFittings = testData.isAutoFittingsToggleVisible;
        component.measureTypeValue$ = of(ItemMeasureType.Length);

        fixture.detectChanges();

        expect(component.generateAutomaticFittings).toEqual(false);
      });
    });
  });

  describe('automatic fittings toggle element', () => {
    [
      { showAutomaticFittings: true, isAutomaticFittingsEnabled: false, measureType: ItemMeasureType.Length },
      { showAutomaticFittings: false, isAutomaticFittingsEnabled: true, measureType: ItemMeasureType.Length },
      { showAutomaticFittings: false, isAutomaticFittingsEnabled: false, measureType: ItemMeasureType.Length },
      { showAutomaticFittings: true, isAutomaticFittingsEnabled: true, measureType: ItemMeasureType.Count },
      { showAutomaticFittings: true, isAutomaticFittingsEnabled: false, measureType: ItemMeasureType.Count },
      { showAutomaticFittings: false, isAutomaticFittingsEnabled: true, measureType: ItemMeasureType.Count },
      { showAutomaticFittings: false, isAutomaticFittingsEnabled: false, measureType: ItemMeasureType.Count },
    ].forEach((testData) => {
      it(`should be invisible if showAutomaticFittings is ${testData.showAutomaticFittings}, isAutomaticFittingsEnabled$ is ${testData.isAutomaticFittingsEnabled} and measureTypeValue$ is ${testData.measureType}`, () => {
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        spyOnProperty(estimateTakeoffFacade, 'isAutoFittingsToggled$').and.returnValue(of(false));

        const stateService = TestBed.inject(StateService);
        spyOnProperty(stateService, 'isAutomaticFittingsEnabled$').and.returnValue(
          of(testData.isAutomaticFittingsEnabled)
        );

        const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
        const component = fixture.componentInstance;
        component.showAutomaticFittings = testData.showAutomaticFittings;
        component.measureTypeValue$ = of(testData.measureType);
        fixture.detectChanges();

        const automaticFittingsToggle = fixture.debugElement.query(By.directive(ToggleButtonComponent));

        expect(automaticFittingsToggle).toEqual(null);
      });
    });

    it(`should be visible if showAutomaticFittings is true, isAutomaticFittingsEnabled$ is true and measureTypeValue$ is length`, () => {
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'isAutomaticFittingsEnabled$').and.returnValue(of(true));

      const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      const component = fixture.componentInstance;
      component.showAutomaticFittings = true;
      component.measureTypeValue$ = of(ItemMeasureType.Length);
      stateService.selectedDrawing$ = of(<any>{ id: '100', estimateId: '200' });
      fixture.detectChanges();

      const automaticFittingsToggle = fixture.debugElement
        .query(By.directive(ToggleButtonComponent))
        .injector.get(ToggleButtonComponent);

      expect(automaticFittingsToggle).not.toEqual(null);
    });

    it('should be enabled if measureType is length', () => {
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'isAutomaticFittingsEnabled$').and.returnValue(of(true));

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      spyOnProperty(estimateTakeoffFacade, 'isAutoFittingsToggled$').and.returnValue(of(false));

      const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      const component = fixture.componentInstance;
      component.showAutomaticFittings = true;
      component.measureTypeValue$ = of(ItemMeasureType.Length);
      stateService.selectedDrawing$ = of(<any>{ id: '100', estimateId: '200' });
      fixture.detectChanges();

      component.measureType = ItemMeasureType.Length;
      fixture.detectChanges();

      const automaticFittingsToggle = fixture.debugElement
        .query(By.directive(ToggleButtonComponent))
        .injector.get(ToggleButtonComponent);

      expect(automaticFittingsToggle.isDisabled).toEqual(false);
    });

    it('should be null if there is no drawing selected', () => {
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'isAutomaticFittingsEnabled$').and.returnValue(of(true));

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(<any>{
        measureType: ItemMeasureType.Length,
        drawingId: 'id',
        estimateId: 'id',
      });

      const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      const component = fixture.componentInstance;
      component.showAutomaticFittings = true;
      component.measureTypeValue$ = of(ItemMeasureType.Length);
      stateService.selectedDrawing$ = of(<any>{ id: '100', estimateId: '100' });
      fixture.detectChanges();

      const automaticFittingsToggle = fixture.debugElement.query(By.directive(ToggleButtonComponent));

      expect(automaticFittingsToggle).toBeNull();
    });

    it('should have the value set with isAutoFittingsToggled$', () => {
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'isAutomaticFittingsEnabled$').and.returnValue(of(true));

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const toggleValue = true;
      spyOnProperty(estimateTakeoffFacade, 'isAutoFittingsToggled$').and.returnValue(of(toggleValue));

      const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      const component = fixture.componentInstance;
      component.showAutomaticFittings = true;
      stateService.selectedDrawing$ = of(<any>{ id: '100', estimateId: '200' });
      component.measureTypeValue$ = of(ItemMeasureType.Length);
      fixture.detectChanges();

      const automaticFittingsToggle = fixture.debugElement
        .query(By.directive(ToggleButtonComponent))
        .injector.get(ToggleButtonComponent);

      expect(automaticFittingsToggle.value).toEqual(toggleValue);
    });
  });

  [true, false].forEach((value) =>
    it('should set isDevAddTakeoffSagaEnabled$ with the featureDevAddTakeoffSaga$ from StateService', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isDevAddTakeoffSagaEnabled$ = of(value);

      const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isDevAddTakeoffSagaEnabled).toEqual(value);
    })
  );

  it('should set currentAnnotation$ with the currentAnnotation$ from StateService', () => {
    const annotation = {
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      annotations: [],
    } as AnnotationGroup;
    const stateService: StateService = TestBed.inject(StateService);
    stateService.currentAnnotation$ = of(annotation);

    const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.currentAnnotation).toEqual(annotation);
  });

  it('should call saveTakeoff if isDevAddTakeoffSagaEnabled is true, the current line item has annotations and generateAutomaticFittings is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isDevAddTakeoffSagaEnabled$ = of(true);
    const annotation = {
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      annotations: [],
      user: {
        id: '112221',
        name: 'test user',
      },
    } as AnnotationGroup;
    stateService.currentAnnotation$ = of(annotation);
    stateService.saveTakeoff = jasmine.createSpy('saveTakeoff');

    const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
    const component = fixture.componentInstance;
    spyOnProperty(component, 'isSubmitDisabled', 'get').and.returnValue(false);
    fixture.detectChanges();
    spyOnProperty(component.itemForm, 'invalid', 'get').and.returnValue(false);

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
      priceUnit: 1,
      laborUnit: 1,
      quantity: 100,
      priceLaborUnitDisplayValue: '1',
    };

    component.generateAutomaticFittings = false;
    component.annotationGroupId = 'id';

    // Button click
    const commitButton = fixture.debugElement.query(By.css('#submitButton'));
    commitButton.nativeElement.click(new Event('click'));

    expect(stateService.saveTakeoff).toHaveBeenCalledTimes(1);
    expect(stateService.saveTakeoff).toHaveBeenCalledWith(
      [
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
      ],
      annotation
    );
  });

  [false, true].forEach((isDevAddTakeoffSagaEnabled) => {
    it(`should call generateAutoFittingsWithLineItems if isDevAddTakeoffSagaEnabled is ${isDevAddTakeoffSagaEnabled}, current line item has annotations and generateAutomaticFittings is true`, () => {
      const facade = TestBed.inject(EstimateTakeoffFacade);
      facade.generateAutoFittingsWithLineItems = jasmine.createSpy('generateAutoFittingsWithLineItems');

      const stateService: StateService = TestBed.inject(StateService);
      stateService.isDevAddTakeoffSagaEnabled$ = of(isDevAddTakeoffSagaEnabled);
      const annotation = {
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        annotations: [],
        user: {
          id: '112221',
          name: 'test user',
        },
      } as AnnotationGroup;
      stateService.currentAnnotation$ = of(annotation);

      const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      const component = fixture.componentInstance;
      spyOnProperty(component, 'isSubmitDisabled', 'get').and.returnValue(false);
      fixture.detectChanges();
      spyOnProperty(component.itemForm, 'invalid', 'get').and.returnValue(false);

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
        priceUnit: 1,
        laborUnit: 1,
        quantity: 100,
        priceLaborUnitDisplayValue: '1',
      };

      component.annotationGroupId = 'annotationGroupId';
      component.generateAutomaticFittings = true;

      // Button click
      const commitButton = fixture.debugElement.query(By.css('#submitButton'));
      commitButton.nativeElement.click(new Event('click'));

      expect(facade.generateAutoFittingsWithLineItems).toHaveBeenCalledTimes(1);
      expect(facade.generateAutoFittingsWithLineItems).toHaveBeenCalledWith(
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
        })
      );
    });
  });

  [false, true].forEach((isDevAddTakeoffSagaEnabled) => {
    it(`should NOT call generateAutoFittingsWithLineItems if isDevAddTakeoffSagaEnabled is ${isDevAddTakeoffSagaEnabled}, current line item does not has annotations and generateAutomaticFittings is true`, () => {
      const facade = TestBed.inject(EstimateTakeoffFacade);
      facade.generateAutoFittingsWithLineItems = jasmine.createSpy('generateAutoFittingsWithLineItems');

      const stateService: StateService = TestBed.inject(StateService);
      stateService.isDevAddTakeoffSagaEnabled$ = of(isDevAddTakeoffSagaEnabled);

      const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      const component = fixture.componentInstance;
      spyOnProperty(component, 'isSubmitDisabled', 'get').and.returnValue(false);
      fixture.detectChanges();
      spyOnProperty(component.itemForm, 'invalid', 'get').and.returnValue(false);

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
        priceUnit: 1,
        laborUnit: 1,
        quantity: 100,
        priceLaborUnitDisplayValue: '1',
      };

      component.annotationGroupId = null;
      component.generateAutomaticFittings = true;

      // Button click
      const commitButton = fixture.debugElement.query(By.css('#submitButton'));
      commitButton.nativeElement.click(new Event('click'));

      expect(facade.generateAutoFittingsWithLineItems).not.toHaveBeenCalled();
    });
  });

  [
    {
      isDevAddTakeoffSagaEnabled: false,
      annotationGroupId: null,
    },
    {
      isDevAddTakeoffSagaEnabled: false,
      annotationGroupId: 'id',
    },
    {
      isDevAddTakeoffSagaEnabled: true,
      annotationGroupId: null,
    },
  ].forEach((testCase) => {
    it(`should call createLineItem if isDevAddTakeoffSagaEnabled is ${testCase.isDevAddTakeoffSagaEnabled}, annotationGroupId is ${testCase.annotationGroupId} and generateAutomaticFittings is false`, () => {
      const facade = TestBed.inject(EstimateTakeoffFacade);
      facade.createLineItem = jasmine.createSpy('createLineItem');

      const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      const component = fixture.componentInstance;
      spyOnProperty(component, 'isSubmitDisabled', 'get').and.returnValue(false);
      fixture.detectChanges();
      spyOnProperty(component.itemForm, 'invalid', 'get').and.returnValue(false);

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
        priceUnit: 1,
        laborUnit: 1,
        quantity: 100,
        priceLaborUnitDisplayValue: '1',
      };

      component.annotationGroupId = testCase.annotationGroupId;
      component.isDevAddTakeoffSagaEnabled = testCase.isDevAddTakeoffSagaEnabled;
      component.generateAutomaticFittings = false;

      // Button click
      const commitButton = fixture.debugElement.query(By.css('#submitButton'));
      commitButton.nativeElement.click(new Event('click'));

      expect(facade.createLineItem).toHaveBeenCalledTimes(1);
      expect(facade.createLineItem).toHaveBeenCalledWith(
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
        })
      );
    });
  });

  it('should set the userId and userName on currentAnnotation if isDevAddTakeoffSagaEnabled is true and the current line item has annotations', () => {
    const annotation = {
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      annotations: [],
    } as AnnotationGroup;

    const stateService: StateService = TestBed.inject(StateService);
    stateService.isDevAddTakeoffSagaEnabled$ = of(true);
    stateService.currentAnnotation$ = of(annotation);
    const userId = '112221';
    const userName = 'test user';
    stateService.userId$ = of(userId);
    stateService.userName$ = of(userName);
    stateService.saveTakeoff = jasmine.createSpy('saveTakeoff');

    const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
    const component = fixture.componentInstance;
    const annotationGroupId = 'id1';
    component.annotationGroupId = annotationGroupId;
    fixture.detectChanges();

    spyOnProperty(component, 'isSubmitDisabled', 'get').and.returnValue(false);
    spyOnProperty(component.itemForm, 'invalid', 'get').and.returnValue(false);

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
      priceUnit: 1,
      laborUnit: 1,
      quantity: 100,
      priceLaborUnitDisplayValue: '1',
    };

    component.onSubmit();

    const expectedAnnotation = {
      drawingId: annotation.drawingId,
      estimateId: annotation.estimateId,
      annotations: [],
      user: {
        id: userId,
        name: userName,
      },
    } as AnnotationGroup;

    expect(stateService.saveTakeoff).toHaveBeenCalledWith(
      [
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
      ],
      expectedAnnotation
    );
  });

  it('should not set the userId and userName on currentAnnotation if are already set', () => {
    const annotation = {
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      annotations: [],
      user: {
        id: '112221',
        name: 'test user',
      },
    } as AnnotationGroup;

    const stateService: StateService = TestBed.inject(StateService);
    stateService.isDevAddTakeoffSagaEnabled$ = of(true);
    stateService.currentAnnotation$ = of(annotation);
    stateService.userId$ = of('221112');
    stateService.userName$ = of('test user 2');
    stateService.saveTakeoff = jasmine.createSpy('saveTakeoff');

    const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
    const component = fixture.componentInstance;
    const annotationGroupId = 'id1';
    component.annotationGroupId = annotationGroupId;
    fixture.detectChanges();

    spyOnProperty(component, 'isSubmitDisabled', 'get').and.returnValue(false);
    spyOnProperty(component.itemForm, 'invalid', 'get').and.returnValue(false);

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
      priceUnit: 1,
      laborUnit: 1,
      quantity: 100,
      priceLaborUnitDisplayValue: '1',
    };

    component.onSubmit();

    const expectedAnnotation = {
      drawingId: annotation.drawingId,
      estimateId: annotation.estimateId,
      annotations: [],
      user: {
        id: annotation.user.id,
        name: annotation.user.name,
      },
    } as AnnotationGroup;

    expect(stateService.saveTakeoff).toHaveBeenCalledWith(
      [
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
      ],
      expectedAnnotation
    );
  });

  describe('retryStateForSagaTakeoff', () => {
    it('should retryStateForSagaTakeoff when isDevAddTakeoffSagaEnabled$ is true', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemError$ = of(true);
      const retryStateForSagaTakeoffSpy = spyOn(estimateTakeoffFacade, 'retryStateForSagaTakeoff');

      const stateService: StateService = TestBed.inject(StateService);
      stateService.isDevAddTakeoffSagaEnabled$ = of(true);

      const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      const component = fixture.componentInstance;
      spyOnProperty(component, 'isSubmitDisabled', 'get').and.returnValue(false as boolean);
      fixture.detectChanges();
      spyOnProperty(component.itemForm, 'invalid', 'get').and.returnValue(false);
      component.isOpen = true;

      const commitButton = fixture.debugElement.query(By.css('#submitButton'));
      commitButton.nativeElement.click(new Event('click'));

      expect(retryStateForSagaTakeoffSpy).toHaveBeenCalled();
    });

    it('should not retryStateForSagaTakeoff when isDevAddTakeoffSagaEnabled$ is false', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isLineItemError$ = of(true);
      const retryStateForSagaTakeoffSpy = spyOn(estimateTakeoffFacade, 'retryStateForSagaTakeoff');

      const stateService: StateService = TestBed.inject(StateService);
      stateService.isDevAddTakeoffSagaEnabled$ = of(false);

      const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      const component = fixture.componentInstance;
      spyOnProperty(component, 'isSubmitDisabled', 'get').and.returnValue(false);
      fixture.detectChanges();
      spyOnProperty(component.itemForm, 'invalid', 'get').and.returnValue(false);
      component.isOpen = true;

      const commitButton = fixture.debugElement.query(By.css('#submitButton'));
      commitButton.nativeElement.click(new Event('click'));

      expect(retryStateForSagaTakeoffSpy).not.toHaveBeenCalled();
    });
  });

  describe('initialize states for graphicalTakeoff and estimateTakeoff', () => {
    it('should call initializeGraphicalTakeoffStateForSaga and initializeStateForSagaTakeoff if isDevAddTakeoffSagaEnabled is true and annotationGroupId is defined', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isDevAddTakeoffSagaEnabled$ = of(true);
      const annotation = {
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        annotations: [],
        user: {
          id: '112221',
          name: 'test user',
        },
      } as AnnotationGroup;
      stateService.currentAnnotation$ = of(annotation);
      stateService.initializeGraphicalTakeoffStateForSaga = jasmine.createSpy('initializeGraphicalTakeoffStateForSaga');

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.initializeStateForSagaTakeoff = jasmine.createSpy('initializeStateForSagaTakeoff');

      const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
      const component = fixture.componentInstance;
      spyOnProperty(component, 'isSubmitDisabled', 'get').and.returnValue(false);
      fixture.detectChanges();
      spyOnProperty(component.itemForm, 'invalid', 'get').and.returnValue(false);

      component.itemForm = <any>{
        value: {
          sizeOne: '1',
          description: 'description',
          measureType: 'length',
        },
      };

      component.priceLaborQuantity = {
        labor: { labor: 1, totalLabor: 100 },
        price: { price: 2, totalPrice: 200 },
        priceLaborUnit: 1,
        priceUnit: 1,
        laborUnit: 1,
        quantity: 100,
        priceLaborUnitDisplayValue: '1',
      };

      component.generateAutomaticFittings = false;
      component.annotationGroupId = 'id';

      //Commit takeoff with button click
      const commitButton = fixture.debugElement.query(By.css('#submitButton'));
      commitButton.nativeElement.click(new Event('click'));

      expect(stateService.initializeGraphicalTakeoffStateForSaga).toHaveBeenCalledTimes(1);
      expect(estimateTakeoffFacade.initializeStateForSagaTakeoff).toHaveBeenCalledTimes(1);
    });

    [
      {
        isDevAddTakeoffSagaEnabled: false,
        annotationGroupId: null,
      },
      {
        isDevAddTakeoffSagaEnabled: false,
        annotationGroupId: 'id',
      },
      {
        isDevAddTakeoffSagaEnabled: true,
        annotationGroupId: null,
      },
    ].forEach((testCase) => {
      it(`should not call initializeGraphicalTakeoffStateForSaga and initializeStateForSagaTakeoff if isDevAddTakeoffSagaEnabled is ${testCase.isDevAddTakeoffSagaEnabled} and annotationGroupId is ${testCase.annotationGroupId}`, () => {
        const stateService: StateService = TestBed.inject(StateService);
        stateService.isDevAddTakeoffSagaEnabled$ = of(testCase.isDevAddTakeoffSagaEnabled);
        const annotation = {
          drawingId: 'drawingId',
          estimateId: 'estimateId',
          annotations: [],
          user: {
            id: '112221',
            name: 'test user',
          },
        } as AnnotationGroup;
        stateService.currentAnnotation$ = of(annotation);
        stateService.initializeGraphicalTakeoffStateForSaga = jasmine.createSpy(
          'initializeGraphicalTakeoffStateForSaga'
        );

        const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.initializeStateForSagaTakeoff = jasmine.createSpy('initializeStateForSagaTakeoff');

        const fixture = TestBed.createComponent(TakeoffCreateCustomItemComponent);
        const component = fixture.componentInstance;
        spyOnProperty(component, 'isSubmitDisabled', 'get').and.returnValue(false);
        fixture.detectChanges();
        spyOnProperty(component.itemForm, 'invalid', 'get').and.returnValue(false);

        component.itemForm = <any>{
          value: {
            sizeOne: '1',
            description: 'description',
            measureType: 'length',
          },
        };

        component.priceLaborQuantity = {
          labor: { labor: 1, totalLabor: 100 },
          price: { price: 2, totalPrice: 200 },
          priceLaborUnit: 1,
          priceUnit: 1,
          laborUnit: 1,
          quantity: 100,
          priceLaborUnitDisplayValue: '1',
        };
        component.annotationGroupId = testCase.annotationGroupId;

        //Commit takeoff with button click
        const commitButton = fixture.debugElement.query(By.css('#submitButton'));
        commitButton.nativeElement.click(new Event('click'));

        expect(stateService.initializeGraphicalTakeoffStateForSaga).not.toHaveBeenCalled();
        expect(estimateTakeoffFacade.initializeStateForSagaTakeoff).not.toHaveBeenCalled();
      });
    });
  });
});
