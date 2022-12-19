import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, forwardRef } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { AbstractControl, FormBuilder, FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { ContentViewType, ItemQuantityComponent, PricingLaborComponent } from '@hcworkspace/hcui/shared/ui';
import { ManageExtendedWbsComponent, WbsExtendedSelectionComponent } from '@hcworkspace/hcui/wbs/feature';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { SpinnerDirective, ToggleButtonComponent } from '@hcworkspace/shared/legacy/ui';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { TranslocoPipe, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockDirective, MockModule, MockPipe, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffWbsBuilderService } from '../../services/takeoff-wbs-builder.service';
import { TakeoffAssemblyItemSearchComponent } from '../takeoff-assembly-item-search/takeoff-assembly-item-search.component';
import { TakeoffAddItemMeasureTypeEventArgs } from './takeoff-add-item-event-args.model';
import { TakeoffAddItemComponent } from './takeoff-add-item.component';

@Component({
  selector: 'mep-item-quantity',
  template: ``,
  providers: [{ provide: ItemQuantityComponent, useExisting: forwardRef(() => MockItemQuantityComponent) }],
})
export class MockItemQuantityComponent extends MockComponent(ItemQuantityComponent) {
  setFocus = jasmine.createSpy('setFocus');
  get quantityForm() {
    return <any>{
      get() {
        return { valueChanges: EMPTY };
      },
    };
  }
}

describe('TakeoffAddItemComponent', () => {
  beforeEach(waitForAsync(() => {
    const formBuilder: FormBuilder = new FormBuilder();
    const translocoPipeStub = <any>{ transform() {} };

    const stateServiceStub = MockService(StateService, {
      featureServerSideCalculations$: of(undefined),
      contentViewType$: of(undefined),
      currencySymbol$: of(undefined),
      userId$: of(undefined),
      userName$: of(undefined),
      get isAutomaticFittingsEnabled$() {
        return of(false);
      },
      isDevAddTakeoffSagaEnabled$: of(false),
      currentAnnotation$: of(),
      saveTakeoff() {},
      initializeGraphicalTakeoffStateForSaga() {},
    });
    const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
      availableLineItemSizes$: EMPTY,
      selectedLineItem$: EMPTY,
      isLineItemError$: EMPTY,
      get isAutoFittingsToggled$() {
        return of(false);
      },
      initializeStateForSagaTakeoff() {},
    });
    const estimateLineItemServiceStub = MockService(EstimateLineItemService, {
      assemblyItemExists() {
        return of(false);
      },
    });
    const takeoffWbsBuilderServiceStub = MockService(TakeoffWbsBuilderService, {
      setWbsPropertiesForLineItem: () => {},
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        FormsModule,
        ReactiveFormsModule.withConfig({ warnOnNgModelWithFormControl: 'never' }),
        MockModule(NgSelectModule),
      ],
      declarations: [
        TakeoffAddItemComponent,
        SliderPanelComponent,
        MockDirective(CdkTrapFocus),
        MockDirective(SpinnerDirective),
        MockDirective(SpinnerDirective),
        MockItemQuantityComponent,
        MockComponent(TakeoffAssemblyItemSearchComponent),
        MockComponent(PricingLaborComponent),
        MockPipe(TranslocoPipe, () => translocoPipeStub.transform()),
        MockComponent(ManageExtendedWbsComponent),
        MockComponent(WbsExtendedSelectionComponent),
        MockComponent(ToggleButtonComponent),
      ],
      providers: [
        { provide: TranslocoPipe, useFactory: () => translocoPipeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: EstimateLineItemService, useFactory: () => estimateLineItemServiceStub },
        { provide: TakeoffWbsBuilderService, useFactory: () => takeoffWbsBuilderServiceStub },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  // When consuming this panel need to verify the slider is destroyed when isOpen is false meaning no reset should be required
  // at which point this test should be removed.
  xit('should reset the quantity form when the panel opens or closes', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const quantityFormInstance = { reset: jasmine.createSpy('reset') };
    component.itemQuantity = <any>{
      quantityForm: {
        get() {
          return quantityFormInstance;
        },
      },
    };

    //component.ngOnChanges({ isSliderOpened: { firstChange: false } });

    expect(quantityFormInstance.reset).toHaveBeenCalled();
  });

  // When consuming this panel the price and labor calculations should be handled as a side effect of quantity changed
  // at which point this test should be removed.
  xit("should update the price and labor when it's emited", () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;

    component.priceLaborQuantity = {
      price: {
        price: 1,
      },
      labor: {
        labor: 1,
      },
      quantity: 1,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
      priceUnit: 1,
      laborUnit: 1,
    };
    fixture.detectChanges();

    component.onQuantityEdited(1);

    expect(component.priceLaborQuantity.quantity).toEqual(1);
  });

  // Unsure why we are doing this, this does not seem to be the responsibility of the add takeoff panel.
  // Investigate and remove this test when behavior has been re-implemented.
  xit('onSubmitButtonClicked() should create null selected node when workbreakdown is null', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    const estimateLineItemSubmittedSpy = spyOn(component.takeoffCommitted, 'emit');

    //component.estimateLineItem = estimateLineItem;
    component.priceLaborQuantity = {
      price: {
        price: 2,
      },
      labor: {
        labor: 2,
      },
      quantity: 1,
      priceLaborUnit: 2,
      priceLaborUnitDisplayValue: '2',
      priceUnit: 2,
      laborUnit: 2,
    };
    fixture.detectChanges();
    //component.itemQuantity = mockItemQuantityComponent;

    const expectedNode = { id: null, treeId: null, nodeName: null, forestId: null };
    component.addTakeoffForm = new FormBuilder().group({
      ...component.estimateLineItem,
      workBreakdown: null,
    });

    spyOnProperty(component.itemQuantity.quantityForm, 'valid').and.returnValue(true);

    component.onCommit();

    expect(estimateLineItemSubmittedSpy).toHaveBeenCalledWith({
      shouldSaveAnnotation: true,
    });
  });

  it('should update the labor and price when estimateLineItem changes', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.selectedLineItem$ = of(<any>{
      unitPrice: 10,
      labor: 10,
      quantity: 10,
      priceLaborUnitDisplayValue: '10 M',
      priceLaborUnit: 10,
    });

    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.priceLaborQuantity.labor.labor).toEqual(10);
    expect(component.priceLaborQuantity.price.price).toEqual(10);
    expect(component.priceLaborQuantity.priceLaborUnit).toEqual(10);
    expect(component.priceLaborQuantity.priceLaborUnitDisplayValue).toEqual('10 M');
    expect(component.priceLaborQuantity.quantity).toEqual(10);
  });

  it('should update the current takeoff item quantity when changed', () => {
    const takeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    takeoffFacade.updateSelectedLineItemQuantity = jasmine.createSpy('updateSelectedLineItemQuantity');

    fixture.detectChanges();
    component.onQuantityEdited(3);

    expect(takeoffFacade.updateSelectedLineItemQuantity).toHaveBeenCalledWith(3);
  });

  it('should close the slider when the form is canceled', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.onCancelButtonClicked();

    expect(component.isOpen).toBeFalsy();
  });

  it('should emit an event when the quantity is cleared', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.quantityCleared, 'emit');
    component.onQuantityCleared();
    fixture.detectChanges();
    expect(component.quantityCleared.emit).toHaveBeenCalled();
  });

  it('should show a spinner when configured as busy', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    component.isOpen = true;
    component.showBusy = true;

    fixture.detectChanges();
    const sliderPanel = fixture.debugElement
      .query(By.directive(SliderPanelComponent))
      .injector.get(SliderPanelComponent);

    expect(sliderPanel.showMepBusy).toBeTruthy();
    expect(sliderPanel.mepBusySize).toEqual('medium');
  });

  it('should NOT show a spinner when configured as not being busy', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    component.isOpen = true;
    component.showBusy = false;

    fixture.detectChanges();
    const sliderPanel = fixture.debugElement
      .query(By.directive(SliderPanelComponent))
      .injector.get(SliderPanelComponent);

    expect(sliderPanel.showMepBusy).toBeFalsy();
  });

  describe('WBS', () => {
    it('should add workBreakdowns control on addTakeoffForm', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      fixture.detectChanges();

      expect(component.addTakeoffForm.controls.workBreakdowns).toBeDefined();
    });
  });

  describe('onCommit()', () => {
    it('should not complete function if form is invalid', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.addTakeoffForm.controls['selectedSizeFormControl'].setErrors({ required: true });
      component.onCommit();

      expect(component.isFormSubmitted).toBe(true);
    });

    it('should complete function if form is valid', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(<any>{});

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;

      spyOn(component.takeoffCommitted, 'emit');

      fixture.detectChanges();
      component.itemQuantity = <any>{ quantityForm: { valid: true } };
      spyOnProperty(component.addTakeoffForm, 'invalid').and.returnValue(false);

      component.onCommit();

      expect(component.takeoffCommitted.emit).toHaveBeenCalled();
    });

    it('should assign annotation group id associated with estimate line item on commit', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(<EstimateLineItem>{ id: '1' });

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.annotationGroupId = '1';
      component.itemQuantity = <any>{ quantityForm: { valid: true } };
      spyOnProperty(component.addTakeoffForm, 'invalid').and.returnValue(false);

      component.onCommit();

      expect(component.estimateLineItem.annotationGroupId).toEqual('1');
    });

    it('should set Manual origin value on estimate line item on commit', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(<EstimateLineItem>{ id: '1' });

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.estimateLineItem = <any>{ id: '1234', estimateId: 'estimateId' };
      component.itemQuantity = <any>{ quantityForm: { valid: true } };

      spyOnProperty(component.addTakeoffForm, 'invalid').and.returnValue(false);

      component.onCommit();

      expect(component.estimateLineItem.origin).toEqual(Origin.Manual);
    });

    it('should call createLineItem when generateAutomaticFittings is false', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const spyOnCreateLineItem = spyOn(estimateTakeoffFacade, 'createLineItem');
      spyOnProperty(estimateTakeoffFacade, 'isAutoFittingsToggled$').and.returnValue(of(false));

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.estimateLineItem = <any>{};
      component.annotationGroupId = '1';
      component.itemQuantity = <any>{ quantityForm: { valid: true } };
      const expectedWbsNodeList = [
        {
          id: '12',
          treeId: 'tr12',
          nodeName: 'node1_test',
          forestId: 'forest_test',
          treeName: 'Work Breakdown',
        },
        {
          id: '13',
          treeId: 'tr13',
          nodeName: 'node2_test',
          forestId: 'forest_test',
          treeName: 'Work Breakdown',
        },
      ];

      const workBreakdownsGroup = {
        WorkBreakdown2: expectedWbsNodeList[0],
        WorkBreakdown3: expectedWbsNodeList[1],
      };

      component.addTakeoffForm = new FormBuilder().group({
        ...component.estimateLineItem,
        workBreakdowns: workBreakdownsGroup,
      });
      spyOnProperty(component.addTakeoffForm, 'invalid').and.returnValue(false);

      component.onCommit();

      expect(spyOnCreateLineItem).toHaveBeenCalledWith(component.estimateLineItem);
    });

    ['annotationGroupId', null].forEach((annotationGroupId) => {
      it(`should call takeoffCommitted with shouldSaveAnnotation on true when isDevAddTakeoffSagaEnabled and generateAutomaticFittings are false and annotationGroupId is ${annotationGroupId}`, () => {
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        const spyOnCreateLineItem = spyOn(estimateTakeoffFacade, 'createLineItem');
        spyOnProperty(estimateTakeoffFacade, 'isAutoFittingsToggled$').and.returnValue(of(false));

        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.estimateLineItem = <EstimateLineItem>{
          estimateId: '992923',
        };
        component.annotationGroupId = annotationGroupId;
        component.itemQuantity = <any>{ quantityForm: { valid: true } };
        component.isDevAddTakeoffSagaEnabled = false;
        component.addTakeoffForm = new FormBuilder().group({
          ...component.estimateLineItem,
        });
        spyOnProperty(component.addTakeoffForm, 'invalid').and.returnValue(false);

        spyOn(component.takeoffCommitted, 'emit');

        component.onCommit();

        expect(component.isFormSubmitted).toBe(false);
        expect(component.estimateLineItem.annotationGroupId).toEqual(component.annotationGroupId);

        expect(spyOnCreateLineItem).toHaveBeenCalledTimes(1);
        expect(spyOnCreateLineItem).toHaveBeenCalledWith(component.estimateLineItem);
        expect(component.takeoffCommitted.emit).toHaveBeenCalledWith({ shouldSaveAnnotation: true });
      });
    });

    it('should call generateAutoFittingsWithLineItems when generateAutomaticFittings is true', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      const spyOngenerateAutoFittings = spyOn(estimateTakeoffFacade, 'generateAutoFittingsWithLineItems');
      spyOnProperty(estimateTakeoffFacade, 'isAutoFittingsToggled$').and.returnValue(of(true));
      estimateTakeoffFacade.selectedLineItem$ = of(<any>{
        measureType: ItemMeasureType.Length,
        drawingId: 'id',
        estimateId: 'id2',
      });

      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'isAutomaticFittingsEnabled$').and.returnValue(of(true));

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.showAutomaticFittings = true;
      fixture.detectChanges();

      component.estimateLineItem = <any>{};
      component.annotationGroupId = '1';
      component.itemQuantity = <any>{ quantityForm: { valid: true } };
      const expectedWbsNodeList = [
        {
          id: '12',
          treeId: 'tr12',
          nodeName: 'node1_test',
          forestId: 'forest_test',
          treeName: 'Work Breakdown',
        },
        {
          id: '13',
          treeId: 'tr13',
          nodeName: 'node2_test',
          forestId: 'forest_test',
          treeName: 'Work Breakdown',
        },
      ];

      const workBreakdownsGroup = {
        WorkBreakdown2: expectedWbsNodeList[0],
        WorkBreakdown3: expectedWbsNodeList[1],
      };

      component.addTakeoffForm = new FormBuilder().group({
        ...component.estimateLineItem,
        workBreakdowns: workBreakdownsGroup,
      });
      spyOnProperty(component.addTakeoffForm, 'invalid').and.returnValue(false);

      component.onCommit();

      expect(spyOngenerateAutoFittings).toHaveBeenCalledWith(component.estimateLineItem);
    });

    it('should set showBusy on true when the addTakeoffForm is valid', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.showBusy = false;

      component.estimateLineItem = <any>{};
      component.annotationGroupId = '1';
      component.itemQuantity = <any>{ quantityForm: { valid: true } };

      spyOnProperty(component.addTakeoffForm, 'invalid').and.returnValue(false);

      component.onCommit();

      expect(component.showBusy).toEqual(true);
    });

    it('should set showBusy on false when the addTakeoffForm is invalid', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.showBusy = false;

      component.estimateLineItem = <any>{};
      component.annotationGroupId = '1';
      component.itemQuantity = <any>{ quantityForm: { valid: true } };

      spyOnProperty(component.addTakeoffForm, 'invalid').and.returnValue(true);

      component.onCommit();

      expect(component.showBusy).toEqual(false);
    });

    it('should call setWbsPropertiesForLineItem with the selected wbs nodes', () => {
      const takeoffWbsService = TestBed.inject(TakeoffWbsBuilderService);
      const spyOnSetWbsProperties = spyOn(takeoffWbsService, 'setWbsPropertiesForLineItem');

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.estimateLineItem = <any>{};
      component.annotationGroupId = '1';
      component.itemQuantity = <any>{ quantityForm: { valid: true } };
      const expectedWbsNodeList = [
        {
          id: '12',
          treeId: 'tr12',
          nodeName: 'node1_test',
          forestId: 'forest_test',
          treeName: 'Work Breakdown',
        },
        {
          id: '13',
          treeId: 'tr13',
          nodeName: 'node2_test',
          forestId: 'forest_test',
          treeName: 'Work Breakdown',
        },
      ];

      const workBreakdownsGroup = {
        WorkBreakdown2: expectedWbsNodeList[0],
        WorkBreakdown3: expectedWbsNodeList[1],
      };

      component.addTakeoffForm = new FormBuilder().group({
        ...component.estimateLineItem,
        workBreakdowns: workBreakdownsGroup,
      });
      spyOnProperty(component.addTakeoffForm, 'invalid').and.returnValue(false);

      component.onCommit();

      expect(spyOnSetWbsProperties).toHaveBeenCalledWith(component.estimateLineItem, expectedWbsNodeList as any);
    });

    it('should call setWbsPropertiesForLineItem with empty wbs node list when workBreakdowns group has no values', () => {
      const takeoffWbsService = TestBed.inject(TakeoffWbsBuilderService);
      const spyOnSetWbsProperties = spyOn(takeoffWbsService, 'setWbsPropertiesForLineItem');

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.estimateLineItem = <any>{};
      component.annotationGroupId = '1';
      component.itemQuantity = <any>{ quantityForm: { valid: true } };

      component.addTakeoffForm = new FormBuilder().group({
        ...component.estimateLineItem,
        workBreakdowns: null,
      });
      spyOnProperty(component.addTakeoffForm, 'invalid').and.returnValue(false);

      component.onCommit();

      expect(spyOnSetWbsProperties).toHaveBeenCalledWith(component.estimateLineItem, []);
    });
  });

  describe('Sizes', () => {
    it('should show the dropdown to select size from multiple sizes for an item', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.estimateLineItem = <any>{ itemId: 'Item Id' };
      component.sizes = ['size 1', 'size 2'];
      component.isOpen = true;
      fixture.detectChanges();

      const sizeDropdown = fixture.debugElement.query(By.directive(NgSelectComponent)).injector.get(NgSelectComponent);
      expect(sizeDropdown).toBeDefined();
    });

    it('should not show the size dropdown if estimate line item is undefined', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.sizes = ['size 1', 'size 2'];
      component.isOpen = true;
      fixture.detectChanges();

      const sizeDropdown = fixture.debugElement.query(By.directive(NgSelectComponent));
      expect(sizeDropdown).toBeNull();
    });

    it('should not show the size dropdown if one/empty size for an item', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.estimateLineItem = <any>{ itemId: 'Item Id' };
      component.sizes = ['size 1'];
      component.isOpen = true;
      fixture.detectChanges();

      const sizeDropdown = fixture.debugElement.query(By.directive(NgSelectComponent));
      expect(sizeDropdown).toBeNull();
    });
  });

  describe('SizeString', () => {
    it('should show default non size string text if customer region is swiss', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      fixture.componentInstance.viewType = ContentViewType.Swiss;
      fixture.componentInstance.isOpen = true;

      fixture.detectChanges();

      const sizeString = fixture.debugElement.query(By.css('#sizeString')).query(By.css('.takeoff-item-detail-content'))
        .nativeElement as HTMLDivElement;
      expect(sizeString.innerText).toEqual('--');
    });

    it('should show default non size string text if estimate line item is assembly', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      fixture.componentInstance.viewType = ContentViewType.UK;
      fixture.componentInstance.isOpen = true;
      fixture.componentInstance.estimateLineItem = <any>{ isAssembly: true };

      fixture.detectChanges();

      const sizeString = fixture.debugElement.query(By.css('#sizeString')).query(By.css('.takeoff-item-detail-content'))
        .nativeElement as HTMLDivElement;
      expect(sizeString.innerText).toEqual('--');
    });

    it('should show default non size string text if estimate line item is not defined', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      fixture.componentInstance.viewType = ContentViewType.UK;
      fixture.componentInstance.isOpen = true;

      fixture.detectChanges();

      const sizeString = fixture.debugElement.query(By.css('#sizeString')).query(By.css('.takeoff-item-detail-content'))
        .nativeElement as HTMLDivElement;
      expect(sizeString.innerText).toEqual('--');
    });

    it("should show default non size string text if estimate line item's size string is empty/whitespace", () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      fixture.componentInstance.viewType = ContentViewType.UK;
      fixture.componentInstance.estimateLineItem = <any>{ sizeString: '   ' };
      fixture.componentInstance.isOpen = true;

      fixture.detectChanges();

      const sizeString = fixture.debugElement.query(By.css('#sizeString')).query(By.css('.takeoff-item-detail-content'))
        .nativeElement as HTMLDivElement;
      expect(sizeString.innerText).toEqual('--');
    });

    it("should show default non size string text if estimate line item's size string is 'No Size'", () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      fixture.componentInstance.viewType = ContentViewType.UK;
      fixture.componentInstance.estimateLineItem = <any>{ sizeString: 'No Size' };
      fixture.componentInstance.isOpen = true;

      fixture.detectChanges();

      const sizeString = fixture.debugElement.query(By.css('#sizeString')).query(By.css('.takeoff-item-detail-content'))
        .nativeElement as HTMLDivElement;
      expect(sizeString.innerText).toEqual('--');
    });

    it('should show appropriate size string', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      fixture.componentInstance.viewType = ContentViewType.UK;
      fixture.componentInstance.estimateLineItem = <any>{ sizeString: '1*1*1' };
      fixture.componentInstance.isOpen = true;

      fixture.detectChanges();

      const sizeString = fixture.debugElement.query(By.css('#sizeString')).query(By.css('.takeoff-item-detail-content'))
        .nativeElement as HTMLDivElement;
      expect(sizeString.innerText).toEqual('1*1*1');
    });
  });

  describe('CatalogNumber', () => {
    it('should show default non catalog number text if estimate line item is assembly', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      fixture.componentInstance.viewType = ContentViewType.UK;
      fixture.componentInstance.isOpen = true;
      fixture.componentInstance.estimateLineItem = <any>{ isAssembly: true };

      fixture.detectChanges();

      const catalogNumber = fixture.debugElement
        .query(By.css('#catalogNumber'))
        .query(By.css('.takeoff-item-detail-content')).nativeElement as HTMLDivElement;
      expect(catalogNumber.innerText).toEqual('--');
    });

    it('should show default non catalog number text if estimate line item is not defined', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      fixture.componentInstance.viewType = ContentViewType.UK;
      fixture.componentInstance.isOpen = true;

      fixture.detectChanges();

      const catalogNumber = fixture.debugElement
        .query(By.css('#catalogNumber'))
        .query(By.css('.takeoff-item-detail-content')).nativeElement as HTMLDivElement;
      expect(catalogNumber.innerText).toEqual('--');
    });

    it("should show default non catalog number text if estimate line item's catalog number is empty/whitespace", () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      fixture.componentInstance.viewType = ContentViewType.UK;
      fixture.componentInstance.estimateLineItem = <any>{ catalogNumber: '   ' };
      fixture.componentInstance.isOpen = true;

      fixture.detectChanges();

      const catalogNumber = fixture.debugElement
        .query(By.css('#catalogNumber'))
        .query(By.css('.takeoff-item-detail-content')).nativeElement as HTMLDivElement;
      expect(catalogNumber.innerText).toEqual('--');
    });

    it('should show appropriate catalogNumber', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      fixture.componentInstance.viewType = ContentViewType.UK;
      fixture.componentInstance.estimateLineItem = <any>{ catalogNumber: 'Catalog Number' };
      fixture.componentInstance.isOpen = true;

      fixture.detectChanges();

      const catalogNumber = fixture.debugElement
        .query(By.css('#catalogNumber'))
        .query(By.css('.takeoff-item-detail-content')).nativeElement as HTMLDivElement;
      expect(catalogNumber.innerText).toEqual('Catalog Number');
    });
  });

  describe('sizeRequiredValidator', () => {
    it('should return required error on control having no value', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      const control = new FormControl(null);
      component.sizes = ['size1', 'size2'];

      const result = component.sizeRequiredValidator(control);

      expect(result).toEqual({ required: true });
    });

    [{ sizes: [null] }, { sizes: ['size'] }].forEach((testData) => {
      it('should not display required error without many sizes that require a dropdown', () => {
        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;
        const control = new FormControl(null);
        component.sizes = testData.sizes;

        const result = component.sizeRequiredValidator(control);

        expect(result).toEqual(null);
      });
    });
  });

  describe('Validation', () => {
    describe('Selected Size', () => {
      it('should fail validation when a size was not selected with a required error', () => {
        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;
        component.sizes = ['size-1', 'size-2'];

        const control = { value: undefined };
        const result = component.sizeRequiredValidator(<any>control);
        expect(result).toEqual({ required: true });
      });

      it('should pass validation when a size was selected', () => {
        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;
        component.sizes = ['size-1', 'size-2'];

        const control = { value: 'size' };
        const result = component.sizeRequiredValidator(<any>control);
        expect(result).toBeFalsy();
      });
    });
  });

  describe('Focus Quantity', () => {
    it('should call setFocus on the itemQuantity component on load', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      expect(component.itemQuantity.setFocus).toHaveBeenCalled();
    });
  });

  describe('Submit button', () => {
    it('should be disabled when the quantity value is empty by default', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      const valueSubject = new Subject();
      spyOnProperty(component, 'quantityControl').and.returnValue({
        invalid: false,
        valueChanges: valueSubject.asObservable(), // inital value on load.
      } as any);
      fixture.detectChanges();

      valueSubject.next(undefined);
      fixture.detectChanges();

      const submitButton = fixture.debugElement.query(By.css('#submitButton')).nativeElement as HTMLButtonElement;

      expect(submitButton.disabled).toBeTruthy();
    });

    it('should be disabled when the quantity value is cleared', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      const valueSubject = new Subject();
      const quantityForm = {
        value: 2,
        invalid: true,
        valueChanges: valueSubject,
      };
      spyOnProperty(component, 'quantityControl').and.returnValue(quantityForm as any);
      fixture.detectChanges();

      quantityForm.invalid = true;
      quantityForm.value = null; // value when cleared
      quantityForm.valueChanges.next(null);
      fixture.detectChanges();

      const submitButton = fixture.debugElement.query(By.css('#submitButton')).nativeElement as HTMLButtonElement;

      expect(submitButton.disabled).toBeTruthy();
    });

    it('should be disabled when the form is invalid', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.sizes = ['1', '2'];
      const valueSubject = new Subject();
      const quantityForm = {
        value: 2,
        invalid: false,
        valueChanges: valueSubject,
      };
      spyOnProperty(component, 'quantityControl').and.returnValue(quantityForm as any);
      fixture.detectChanges();
      quantityForm.valueChanges.next(2);

      fixture.detectChanges();

      const submitButton = fixture.debugElement.query(By.css('#submitButton')).nativeElement as HTMLButtonElement;

      expect(submitButton.disabled).toBeTruthy();
    });

    it('should be enabled when the addTakeoff form is valid and a quantity has been entered', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      const valueSubject = new Subject();
      const quantityForm = {
        value: 2,
        invalid: false,
        valueChanges: valueSubject,
      };
      spyOnProperty(component, 'quantityControl').and.returnValue(quantityForm as any);
      fixture.detectChanges();
      quantityForm.valueChanges.next(2);

      fixture.detectChanges();

      const submitButton = fixture.debugElement.query(By.css('#submitButton')).nativeElement as HTMLButtonElement;

      expect(submitButton.disabled).toBeFalsy();
    });
  });

  describe('MeasureTypeChanged', () => {
    it('should update the measureType when measure type is changed', () => {
      const takeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      takeoffFacade.setSelectedLineItemMeasureType = jasmine.createSpy('setSelectedLineItemMeasureType');

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      fixture.detectChanges();

      const itemQuantityComponent = fixture.debugElement
        .query(By.directive(ItemQuantityComponent))
        .injector.get(ItemQuantityComponent);
      itemQuantityComponent.measureTypeChanged.emit(ItemMeasureType.Count);

      expect(takeoffFacade.setSelectedLineItemMeasureType).toHaveBeenCalledWith(ItemMeasureType.Count);
    });

    it('should emit measure type changed event when measure type is changed', () => {
      const takeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      takeoffFacade.selectedLineItem$ = of(<EstimateLineItem>{ id: '1' });
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component.measureTypeChanged, 'emit');

      const itemQuantityComponent = fixture.debugElement
        .query(By.directive(ItemQuantityComponent))
        .injector.get(ItemQuantityComponent);
      itemQuantityComponent.measureTypeChanged.emit(ItemMeasureType.Count);

      expect(component.measureTypeChanged.emit).toHaveBeenCalledWith(<TakeoffAddItemMeasureTypeEventArgs>{
        estimateLineItem: <EstimateLineItem>{ id: '1' },
        measureType: ItemMeasureType.Count,
      });
    });
  });

  describe('ComponentReadyEvent', () => {
    it('should provide the current line item to the consumer', () => {
      const takeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      takeoffFacade.selectedLineItem$ = of(<EstimateLineItem>{ id: '1' });

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      const componentReadySpy = spyOn(component.componentReady, 'emit');
      fixture.detectChanges();

      const componentReadyEventArgs = componentReadySpy.calls.first().args[0];
      expect(componentReadyEventArgs.estimateLineItem).toEqual(<EstimateLineItem>{ id: '1' });
    });

    it('should provide an interface to the consumer that allows takeoff to be committed', () => {
      const takeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      takeoffFacade.selectedLineItem$ = of(<EstimateLineItem>{ id: '1' });

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      const componentReadySpy = spyOn(component.componentReady, 'emit');
      fixture.detectChanges();

      const componentReadyEventArgs = componentReadySpy.calls.first().args[0];
      componentReadyEventArgs.api.commit();

      expect(component.isFormSubmitted).toBeTruthy();
    });

    it('should provide an interface to the consumer that allows takeoff to be cancelled', () => {
      const takeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      takeoffFacade.selectedLineItem$ = of(<EstimateLineItem>{ id: '1' });

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      const componentReadySpy = spyOn(component.componentReady, 'emit');
      fixture.detectChanges();

      const componentReadyEventArgs = componentReadySpy.calls.first().args[0];

      let takeoffCancelled = false;
      component.takeoffCancelled.subscribe(() => (takeoffCancelled = true));
      componentReadyEventArgs.api.cancel();

      expect(takeoffCancelled).toBeTruthy();
    });

    it('should provide an interface to the consumer that allows takeoff quantity to be cleared', () => {
      const takeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      takeoffFacade.selectedLineItem$ = of(<EstimateLineItem>{ id: '1' });

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      const componentReadySpy = spyOn(component.componentReady, 'emit');
      fixture.detectChanges();
      component.itemQuantity = <any>{ resetForm: jasmine.createSpy('resetForm') };

      const componentReadyEventArgs = componentReadySpy.calls.first().args[0];

      componentReadyEventArgs.api.clearItemQuantity();

      expect(component.itemQuantity.resetForm).toHaveBeenCalled();
    });

    it('should provide an interface to the consumer that allows the takeoff panel to be closed', () => {
      const takeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      takeoffFacade.selectedLineItem$ = of(<EstimateLineItem>{ id: '1' });

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      const componentReadySpy = spyOn(component.componentReady, 'emit');
      fixture.detectChanges();
      component.addTakeoffForm.reset = jasmine.createSpy('reset');

      const componentReadyEventArgs = componentReadySpy.calls.first().args[0];

      componentReadyEventArgs.api.closeTakeoffPanel();

      expect(component.addTakeoffForm.reset).toHaveBeenCalled();
    });
  });

  it('setIsAutoFittingsToggled() should call setIsAutoFittingsToggled from EstimateTakeoffFacade', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    const setIsAutomaticFittingsSpy = spyOn(estimateTakeoffFacade, 'setIsAutoFittingsToggled');

    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.setIsAutoFittingsToggled(true);

    expect(setIsAutomaticFittingsSpy).toHaveBeenCalledWith(true);
  });

  it('should set isLengthMeasureType$ with true when measureType of the selectedItem is length', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.selectedLineItem$ = of(<any>{ measureType: ItemMeasureType.Length });

    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emits = [];
    component.isLengthMeasureType$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(true);
  });

  it('should set isLengthMeasureType$ with false when measureType of the selectedItem is not length', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.selectedLineItem$ = of(<any>{ measureType: ItemMeasureType.Count });

    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emits = [];
    component.isLengthMeasureType$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(false);
  });

  it('should set isLengthMeasureType$ with false when measureType of the selectedItem is undefined', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.selectedLineItem$ = of(<any>{});

    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const emits = [];
    component.isLengthMeasureType$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(false);
  });

  describe('automatic fittings toggle flags', () => {
    it('should set isAutoFittingsToggleVisible$ when isAutomaticFittingsEnabled$ and isLengthMeasureType$ observables emit', () => {
      const expectedToggleVisibility = true;
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'isAutomaticFittingsEnabled$').and.returnValue(of(expectedToggleVisibility));

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(<any>{
        measureType: ItemMeasureType.Length,
        drawingId: 'id',
        estimateId: 'id2',
      });

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.showAutomaticFittings = expectedToggleVisibility;
      fixture.detectChanges();

      const emits = [];
      component.isAutoFittingsToggleVisible$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(expectedToggleVisibility);
    });

    it('should set isAutoFittingsToggled$ with isAutoFittingsToggled$ from EstimateTakeoffFacade', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      spyOnProperty(estimateTakeoffFacade, 'isAutoFittingsToggled$').and.returnValue(of(true));

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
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
      estimateTakeoffFacade.selectedLineItem$ = of(<any>{
        measureType: ItemMeasureType.Length,
        drawingId: 'id',
        estimateId: 'id2',
      });

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.showAutomaticFittings = true;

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
        estimateTakeoffFacade.selectedLineItem$ = of(<any>{ measureType: ItemMeasureType.Length });

        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;
        component.showAutomaticFittings = testData.isAutoFittingsToggleVisible;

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
      it(`should be invisible if showAutomaticFittings is ${testData.showAutomaticFittings}, isAutomaticFittingsEnabled$ is ${testData.isAutomaticFittingsEnabled} and estimateLineItem.measureType is ${testData.measureType}`, () => {
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        spyOnProperty(estimateTakeoffFacade, 'isAutoFittingsToggled$').and.returnValue(of(false));
        estimateTakeoffFacade.selectedLineItem$ = of(<any>{ measureType: testData.measureType });

        const stateService = TestBed.inject(StateService);
        spyOnProperty(stateService, 'isAutomaticFittingsEnabled$').and.returnValue(
          of(testData.isAutomaticFittingsEnabled)
        );

        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;
        component.showAutomaticFittings = testData.showAutomaticFittings;
        fixture.detectChanges();

        const automaticFittingsToggle = fixture.debugElement.query(By.directive(ToggleButtonComponent));

        expect(automaticFittingsToggle).toEqual(null);
      });
    });

    it(`should be visible if showAutomaticFittings is true, isAutomaticFittingsEnabled$ is true and estimateLineItem.measureType is length`, () => {
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'isAutomaticFittingsEnabled$').and.returnValue(of(true));

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(<any>{
        measureType: ItemMeasureType.Length,
        drawingId: 'id',
        estimateId: 'id2',
      });

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.showAutomaticFittings = true;
      fixture.detectChanges();

      const automaticFittingsToggle = fixture.debugElement
        .query(By.directive(ToggleButtonComponent))
        .injector.get(ToggleButtonComponent);

      expect(automaticFittingsToggle).not.toEqual(null);
    });

    it('should be enabled if estimateLineItem.measureType is length', () => {
      const stateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'isAutomaticFittingsEnabled$').and.returnValue(of(true));

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(<any>{
        measureType: ItemMeasureType.Length,
        drawingId: 'id',
        estimateId: 'id2',
      });

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.showAutomaticFittings = true;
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

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.showAutomaticFittings = true;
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
      estimateTakeoffFacade.selectedLineItem$ = of(<any>{
        measureType: ItemMeasureType.Length,
        drawingId: 'id',
        estimateId: 'id2',
      });

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.showAutomaticFittings = true;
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

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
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

    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.currentAnnotation).toEqual(annotation);
  });

  it('should call saveTakeoff() if isDevAddTakeoffSagaEnabled is true, current line item has annotations and generateAutomaticFittings is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.saveTakeoff = jasmine.createSpy('saveTakeoff');

    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    const valueSubject = new Subject();
    const quantityForm = {
      value: 2,
      invalid: false,
      valueChanges: valueSubject.asObservable(),
    } as AbstractControl<any, any>;
    spyOnProperty(component, 'quantityControl').and.returnValue(quantityForm);
    fixture.detectChanges();
    valueSubject.next(2);

    fixture.detectChanges();
    component.itemQuantity = <any>{ quantityForm: { valid: true } };
    const estimateLineItem: EstimateLineItem = {
      id: null,
      catalog: Catalog.Luckins,
      catalogNumber: '12345',
      discountMultiplier: 1,
      estimateId: '1',
      itemId: '1',
      itemDescription: 'Test description',
      itemType: 'itemType',
      labor: 0,
      laborTotal: 0,
      manufacturer: 'test manufacturer',
      material: ' ',
      netPrice: 0,
      origin: Origin.Manual,
      priceTotal: 0,
      priceLaborUnit: 100,
      priceLaborUnitDisplayValue: '100',
      priceQuantity: 1,
      laborQuantity: 1,
      sizeString: 'No Size',
      sizes: [],
      unitPrice: 123.89,
      quantity: 0,
      wbsMetadata: {},
      isAssembly: false,
    };
    component.estimateLineItem = estimateLineItem;
    spyOnProperty(component.addTakeoffForm, 'invalid', 'get').and.returnValue(false);

    const annotation = {
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      annotations: [],
    } as AnnotationGroup;

    component.isDevAddTakeoffSagaEnabled = true;
    component.generateAutomaticFittings = false;
    component.annotationGroupId = 'id';
    component.currentAnnotation = annotation;

    // Button click
    const commitButton = fixture.debugElement.query(By.css('#submitButton'));
    commitButton.nativeElement.click(new Event('click'));
    expect(stateService.saveTakeoff).toHaveBeenCalledTimes(1);
    expect(stateService.saveTakeoff).toHaveBeenCalledWith([estimateLineItem], annotation);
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

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      const valueSubject = new Subject();
      const quantityForm = {
        value: 2,
        invalid: false,
        valueChanges: valueSubject.asObservable(),
      } as AbstractControl<any, any>;
      spyOnProperty(component, 'quantityControl').and.returnValue(quantityForm);
      fixture.detectChanges();
      valueSubject.next(2);

      fixture.detectChanges();
      component.itemQuantity = <any>{ quantityForm: { valid: true } };
      const estimateLineItem: EstimateLineItem = {
        id: null,
        catalog: Catalog.Luckins,
        catalogNumber: '12345',
        discountMultiplier: 1,
        estimateId: '1',
        itemId: '1',
        itemDescription: 'Test description',
        itemType: 'itemType',
        labor: 0,
        laborTotal: 0,
        manufacturer: 'test manufacturer',
        material: ' ',
        netPrice: 0,
        origin: Origin.Manual,
        priceTotal: 0,
        priceLaborUnit: 100,
        priceLaborUnitDisplayValue: '100',
        priceQuantity: 1,
        laborQuantity: 1,
        sizeString: 'No Size',
        sizes: [],
        unitPrice: 123.89,
        quantity: 0,
        wbsMetadata: {},
        isAssembly: false,
      };
      component.estimateLineItem = estimateLineItem;
      spyOnProperty(component.addTakeoffForm, 'invalid', 'get').and.returnValue(false);

      component.annotationGroupId = 'annotationGroupId';
      component.generateAutomaticFittings = true;

      // Button click
      const commitButton = fixture.debugElement.query(By.css('#submitButton'));
      commitButton.nativeElement.click(new Event('click'));

      expect(facade.generateAutoFittingsWithLineItems).toHaveBeenCalledTimes(1);
      expect(facade.generateAutoFittingsWithLineItems).toHaveBeenCalledWith(estimateLineItem);
    });
  });

  [false, true].forEach((isDevAddTakeoffSagaEnabled) => {
    it(`should NOT call generateAutoFittingsWithLineItems if isDevAddTakeoffSagaEnabled is ${isDevAddTakeoffSagaEnabled}, current line item does not has annotations and generateAutomaticFittings is true`, () => {
      const facade = TestBed.inject(EstimateTakeoffFacade);
      facade.generateAutoFittingsWithLineItems = jasmine.createSpy('generateAutoFittingsWithLineItems');

      const stateService: StateService = TestBed.inject(StateService);
      stateService.isDevAddTakeoffSagaEnabled$ = of(isDevAddTakeoffSagaEnabled);

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      const valueSubject = new Subject();
      const quantityForm = {
        value: 2,
        invalid: false,
        valueChanges: valueSubject.asObservable(),
      } as AbstractControl<any, any>;
      spyOnProperty(component, 'quantityControl').and.returnValue(quantityForm);
      fixture.detectChanges();
      valueSubject.next(2);

      fixture.detectChanges();
      component.itemQuantity = <any>{ quantityForm: { valid: true } };
      const estimateLineItem: EstimateLineItem = {
        id: null,
        catalog: Catalog.Luckins,
        catalogNumber: '12345',
        discountMultiplier: 1,
        estimateId: '1',
        itemId: '1',
        itemDescription: 'Test description',
        itemType: 'itemType',
        labor: 0,
        laborTotal: 0,
        manufacturer: 'test manufacturer',
        material: ' ',
        netPrice: 0,
        origin: Origin.Manual,
        priceTotal: 0,
        priceLaborUnit: 100,
        priceLaborUnitDisplayValue: '100',
        priceQuantity: 1,
        laborQuantity: 1,
        sizeString: 'No Size',
        sizes: [],
        unitPrice: 123.89,
        quantity: 0,
        wbsMetadata: {},
        isAssembly: false,
      };
      component.estimateLineItem = estimateLineItem;
      spyOnProperty(component.addTakeoffForm, 'invalid', 'get').and.returnValue(false);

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

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      const valueSubject = new Subject();
      const quantityForm = {
        value: 2,
        invalid: false,
        valueChanges: valueSubject.asObservable(),
      } as AbstractControl<any, any>;
      spyOnProperty(component, 'quantityControl').and.returnValue(quantityForm);
      fixture.detectChanges();
      valueSubject.next(2);

      fixture.detectChanges();
      component.itemQuantity = <any>{ quantityForm: { valid: true } };
      const estimateLineItem: EstimateLineItem = {
        id: null,
        catalog: Catalog.Luckins,
        catalogNumber: '12345',
        discountMultiplier: 1,
        estimateId: '1',
        itemId: '1',
        itemDescription: 'Test description',
        itemType: 'itemType',
        labor: 0,
        laborTotal: 0,
        manufacturer: 'test manufacturer',
        material: ' ',
        netPrice: 0,
        origin: Origin.Manual,
        priceTotal: 0,
        priceLaborUnit: 100,
        priceLaborUnitDisplayValue: '100',
        priceQuantity: 1,
        laborQuantity: 1,
        sizeString: 'No Size',
        sizes: [],
        unitPrice: 123.89,
        quantity: 0,
        wbsMetadata: {},
        isAssembly: false,
      };
      component.estimateLineItem = estimateLineItem;
      spyOnProperty(component.addTakeoffForm, 'invalid', 'get').and.returnValue(false);

      component.annotationGroupId = testCase.annotationGroupId;
      component.isDevAddTakeoffSagaEnabled = testCase.isDevAddTakeoffSagaEnabled;
      component.generateAutomaticFittings = false;

      // Button click
      const commitButton = fixture.debugElement.query(By.css('#submitButton'));
      commitButton.nativeElement.click(new Event('click'));

      expect(facade.createLineItem).toHaveBeenCalledTimes(1);
      expect(facade.createLineItem).toHaveBeenCalledWith(estimateLineItem);
    });
  });

  it('should set the userId and userName on currentAnnotation if isDevAddTakeoffSagaEnabled is true and the current line item has annotations', () => {
    const estimateLineItem = {
      id: null,
      isAssembly: true,
    } as EstimateLineItem;
    const annotation = {
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      annotations: [],
    } as AnnotationGroup;

    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.selectedLineItem$ = of(estimateLineItem);

    const stateService: StateService = TestBed.inject(StateService);
    stateService.isDevAddTakeoffSagaEnabled$ = of(true);
    stateService.currentAnnotation$ = of(annotation);
    const userId = '112221';
    const userName = 'test user';
    stateService.userId$ = of(userId);
    stateService.userName$ = of(userName);
    stateService.saveTakeoff = jasmine.createSpy('saveTakeoff');

    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    const annotationGroupId = 'id1';
    component.annotationGroupId = annotationGroupId;
    fixture.detectChanges();

    const quantityForm = {
      value: 2,
      invalid: false,
      valid: true,
      valueChanges: new Subject().asObservable(),
    } as AbstractControl<any, any>;
    spyOnProperty(component, 'quantityControl').and.returnValue(quantityForm);
    component.itemQuantity = <any>{ quantityForm: quantityForm };

    spyOnProperty(component.addTakeoffForm, 'invalid', 'get').and.returnValue(false);

    component.onCommit();

    const expectedLineItem = {
      id: estimateLineItem.id,
      origin: Origin.Manual,
      annotationGroupId: annotationGroupId,
      isAssembly: estimateLineItem.isAssembly,
    } as EstimateLineItem;

    const expectedAnnotation = {
      drawingId: annotation.drawingId,
      estimateId: annotation.estimateId,
      annotations: [],
      user: {
        id: userId,
        name: userName,
      },
    } as AnnotationGroup;

    expect(stateService.saveTakeoff).toHaveBeenCalledWith([expectedLineItem], expectedAnnotation);
  });

  it('should not set the userId and userName on currentAnnotation if are already set', () => {
    const estimateLineItem = {
      id: null,
      isAssembly: true,
    } as EstimateLineItem;
    const annotation = {
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      annotations: [],
      user: {
        id: '112221',
        name: 'test user',
      },
    } as AnnotationGroup;

    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.selectedLineItem$ = of(estimateLineItem);

    const stateService: StateService = TestBed.inject(StateService);
    stateService.isDevAddTakeoffSagaEnabled$ = of(true);
    stateService.currentAnnotation$ = of(annotation);
    stateService.userId$ = of('221112');
    stateService.userName$ = of('test user 2');
    stateService.saveTakeoff = jasmine.createSpy('saveTakeoff');

    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    const annotationGroupId = 'id1';
    component.annotationGroupId = annotationGroupId;
    fixture.detectChanges();

    const quantityForm = {
      value: 2,
      invalid: false,
      valid: true,
      valueChanges: new Subject().asObservable(),
    } as AbstractControl<any, any>;
    spyOnProperty(component, 'quantityControl').and.returnValue(quantityForm);
    component.itemQuantity = <any>{ quantityForm: quantityForm };

    spyOnProperty(component.addTakeoffForm, 'invalid', 'get').and.returnValue(false);

    component.onCommit();

    const expectedLineItem = {
      id: estimateLineItem.id,
      annotationGroupId: annotationGroupId,
      origin: Origin.Manual,
      isAssembly: estimateLineItem.isAssembly,
    } as EstimateLineItem;

    const expectedAnnotation = {
      drawingId: annotation.drawingId,
      estimateId: annotation.estimateId,
      annotations: [],
      user: {
        id: annotation.user.id,
        name: annotation.user.name,
      },
    } as AnnotationGroup;

    expect(stateService.saveTakeoff).toHaveBeenCalledWith([expectedLineItem], expectedAnnotation);
  });

  it('should call retryStateForSagaTakeoff when isDevAddTakeoffSagaEnabled is true and an error is thrown for the retry flow', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.isLineItemError$ = of(true);
    const retryStateSpy = spyOn(estimateTakeoffFacade, 'retryStateForSagaTakeoff');

    const stateService: StateService = TestBed.inject(StateService);
    stateService.isDevAddTakeoffSagaEnabled$ = of(true);

    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    component.isOpen = true;
    fixture.detectChanges();

    const sliderPanel = fixture.debugElement
      .query(By.directive(SliderPanelComponent))
      .injector.get(SliderPanelComponent);

    expect(retryStateSpy).toHaveBeenCalled();
    expect(sliderPanel.showMepBusy).toEqual(false);
  });

  describe('initialize states for graphicalTakeoff and estimateTakeoff', () => {
    it('should call initializeGraphicalTakeoffStateForSaga and initializeStateForSagaTakeoff if isDevAddTakeoffSagaEnabled is true and annotationGroupId is defined', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isDevAddTakeoffSagaEnabled$ = of(true);
      stateService.initializeGraphicalTakeoffStateForSaga = jasmine.createSpy('initializeGraphicalTakeoffStateForSaga');

      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.initializeStateForSagaTakeoff = jasmine.createSpy('initializeStateForSagaTakeoff');

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      const valueSubject = new Subject();
      const quantityForm = {
        value: 2,
        invalid: false,
        valueChanges: valueSubject.asObservable(),
      } as AbstractControl<any, any>;
      spyOnProperty(component, 'quantityControl').and.returnValue(quantityForm);
      fixture.detectChanges();
      valueSubject.next(2);
      fixture.detectChanges();
      component.itemQuantity = <any>{ quantityForm: { valid: true } };
      component.estimateLineItem = {
        id: null,
        estimateId: 'estimateId',
        itemId: '1',
        itemDescription: 'Test description',
      } as EstimateLineItem;
      component.annotationGroupId = 'id';
      component.currentAnnotation = {
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        annotations: [],
      } as AnnotationGroup;
      spyOnProperty(component.addTakeoffForm, 'invalid', 'get').and.returnValue(false);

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

        stateService.initializeGraphicalTakeoffStateForSaga = jasmine.createSpy(
          'initializeGraphicalTakeoffStateForSaga'
        );

        const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.initializeStateForSagaTakeoff = jasmine.createSpy('initializeStateForSagaTakeoff');

        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;
        const valueSubject = new Subject();
        const quantityForm = {
          value: 2,
          invalid: false,
          valueChanges: valueSubject.asObservable(),
        } as AbstractControl<any, any>;
        spyOnProperty(component, 'quantityControl').and.returnValue(quantityForm);
        fixture.detectChanges();
        valueSubject.next(2);
        fixture.detectChanges();
        component.itemQuantity = <any>{ quantityForm: { valid: true } };
        component.estimateLineItem = {
          id: null,
          estimateId: 'estimateId',
          itemId: '1',
          itemDescription: 'Test description',
        } as EstimateLineItem;
        component.annotationGroupId = testCase.annotationGroupId;
        component.currentAnnotation = {
          drawingId: 'drawingId',
          estimateId: 'estimateId',
          annotations: [],
        } as AnnotationGroup;
        spyOnProperty(component.addTakeoffForm, 'invalid', 'get').and.returnValue(false);

        //Commit takeoff with button click
        const commitButton = fixture.debugElement.query(By.css('#submitButton'));
        commitButton.nativeElement.click(new Event('click'));

        expect(stateService.initializeGraphicalTakeoffStateForSaga).not.toHaveBeenCalled();
        expect(estimateTakeoffFacade.initializeStateForSagaTakeoff).not.toHaveBeenCalled();
      });
    });
  });

  describe('show busy spinner based on selectedLineItem$ and isCommitted', () => {
    it('should set showBusy on true when selectedLineItem$ emits and isCommitted is true for a valid commit', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of({
        id: null,
        estimateId: 'estimateId',
        itemId: '1',
        itemDescription: 'Test description',
      } as EstimateLineItem);

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isCommitted).toEqual(false);
      expect(component.showBusy).toEqual(false);

      component.itemQuantity = <any>{ quantityForm: { valid: true } };
      spyOnProperty(component.addTakeoffForm, 'invalid', 'get').and.returnValue(false);

      component.onCommit();

      expect(component.isCommitted).toEqual(true);
      expect(component.showBusy).toEqual(true);
    });

    it('should set showBusy on false when selectedLineItem$ emits and isCommitted is false for an invalid commit', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of({
        id: null,
        estimateId: 'estimateId',
        itemId: '1',
        itemDescription: 'Test description',
      } as EstimateLineItem);

      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isCommitted).toEqual(false);
      expect(component.showBusy).toEqual(false);

      spyOnProperty(component.addTakeoffForm, 'invalid', 'get').and.returnValue(true);

      component.onCommit();

      expect(component.isCommitted).toEqual(false);
      expect(component.showBusy).toEqual(false);
    });
  });

  it('should set isCommitted on false when isLineItemError$ emits true, slider is opened and isDevAddTakeoffSagaEnabled is true', () => {
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.isLineItemError$ = of(true);

    const stateService: StateService = TestBed.inject(StateService);
    stateService.isDevAddTakeoffSagaEnabled$ = of(true);

    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    component.isOpen = true;
    component.isCommitted = true;
    fixture.detectChanges();

    expect(component.isCommitted).toEqual(false);
  });
});
