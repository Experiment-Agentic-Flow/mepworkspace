import { waitForAsync, TestBed } from '@angular/core/testing';
import { FormBuilder, FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ContentViewType, ItemQuantityComponent, PricingLaborComponent } from '@hcworkspace/hcui/shared/ui';
import { AssemblyDetailsComponent } from '@hcworkspace/hcui/takeoff/ui';
import { SpinnerDirective, ToggleButtonComponent } from '@hcworkspace/shared/legacy/ui';
import { BusyDirective } from '@hcworkspace/shared/legacy/utils-common';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { TranslocoPipe, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockDirective, MockModule, MockPipe, MockService } from 'ng-mocks';
import { TakeoffAddItemComponent } from './takeoff-add-item.component';
import { StateService } from '../../application-services/state.service';
import { EMPTY, of, ReplaySubject, Subject, throwError } from 'rxjs';
import { TakeoffAssemblyItemSearchComponent } from '../takeoff-assembly-item-search/takeoff-assembly-item-search.component';
import { Catalog, EstimateLineItem, ItemMeasureType, Origin } from '@hcworkspace/data-models/estimate-models';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { ManageExtendedWbsComponent, WbsExtendedSelectionComponent } from '@hcworkspace/hcui/wbs/feature';
import { Component, forwardRef } from '@angular/core';
import { TakeoffAddItemMeasureTypeEventArgs } from './takeoff-add-item-event-args.model';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TakeoffWbsBuilderService } from '../../services/takeoff-wbs-builder.service';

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
  beforeEach(
    waitForAsync(() => {
      const formBuilder: FormBuilder = new FormBuilder();
      const translocoPipeStub = <any>{ transform() {} };

      const stateServiceStub = MockService(StateService, {
        featureServerSideCalculations$: of(undefined),
        contentViewType$: of(undefined),
        currencySymbol$: of(undefined),
        userId$: of(undefined),
        get isAutomaticFittingsEnabled$() {
          return of(false);
        },
      });
      const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
        availableLineItemSizes$: EMPTY,
        selectedLineItem$: EMPTY,
        get isAutoFittingsToggled$() {
          return of(false);
        },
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
          MockDirective(BusyDirective),
          MockDirective(SpinnerDirective),
          MockItemQuantityComponent,
          MockComponent(AssemblyDetailsComponent),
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
    })
  );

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

    component.onCommitButtonClicked();

    expect(estimateLineItemSubmittedSpy).toHaveBeenCalledWith({
      estimateItem: component.estimateLineItem,
      node: expectedNode,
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

  describe('onCommitButtonClicked()', () => {
    it('should not complete function if form is invalid', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.addTakeoffForm.controls['selectedSizeFormControl'].setErrors({ required: true });
      component.onCommitButtonClicked();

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

      component.onCommitButtonClicked();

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

      component.onCommitButtonClicked();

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

      component.onCommitButtonClicked();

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

      component.onCommitButtonClicked();

      expect(spyOnCreateLineItem).toHaveBeenCalledWith(component.estimateLineItem);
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

      component.onCommitButtonClicked();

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

      component.onCommitButtonClicked();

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

      component.onCommitButtonClicked();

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

      component.onCommitButtonClicked();

      expect(spyOnSetWbsProperties).toHaveBeenCalledWith(component.estimateLineItem, expectedWbsNodeList);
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

      component.onCommitButtonClicked();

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

  describe('uniqueAssemblyDescriptionValidatorFn', () => {
    it('should fail the validation when a description is not unique', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.estimateLineItem = <any>{
        estimateId: 'estimateID',
        isAssembly: true,
        catalog: Catalog.Custom,
      };
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      spyOn(estimateLineItemService, 'assemblyItemExists').and.returnValue(of({ duplicatedDescription: true }));

      let emittedValue;
      const result = component.uniqueAssemblyDescriptionValidatorFn(<any>{ value: 'NON UNIQUE VALUE' });
      result.subscribe((value) => (emittedValue = value));

      expect(emittedValue).toEqual({ duplicatedDescription: true });
      expect(estimateLineItemService.assemblyItemExists).toHaveBeenCalled();
    });

    it('should pass the validation when a description is unique', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.estimateLineItem = <any>{ estimateId: 'estimateID' };
      component.estimateLineItem = <any>{
        estimateId: 'estimateID',
        isAssembly: true,
        catalog: Catalog.Custom,
      };
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      spyOn(estimateLineItemService, 'assemblyItemExists').and.returnValue(of(null));

      let emittedValue;
      const result = component.uniqueAssemblyDescriptionValidatorFn(<any>{ value: 'UNIQUE VALUE' });
      result.subscribe((value) => (emittedValue = value));

      expect(emittedValue).toBeNull();
      expect(estimateLineItemService.assemblyItemExists).toHaveBeenCalled();
    });

    it('should not validate when estimate id or description are null', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.estimateLineItem = <any>{ estimateId: null };
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      spyOn(estimateLineItemService, 'assemblyItemExists').and.returnValue(of(null));

      let emittedValue;
      const result = component.uniqueAssemblyDescriptionValidatorFn(<any>{ value: null });
      result.subscribe((value) => (emittedValue = value));

      expect(emittedValue).toBeNull();
      expect(estimateLineItemService.assemblyItemExists).not.toHaveBeenCalled();
    });

    it('should not validate when estimate line item is not a customized assembly', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.estimateLineItem = <any>{
        estimateId: 'estimateID',
        isAssembly: true,
        catalog: Catalog.Assemblies,
      };
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      spyOn(estimateLineItemService, 'assemblyItemExists').and.returnValue(of(null));

      let emittedValue;
      const result = component.uniqueAssemblyDescriptionValidatorFn(<any>{ value: 'DESCRIPTION' });
      result.subscribe((value) => (emittedValue = value));

      expect(emittedValue).toBeNull();
      expect(estimateLineItemService.assemblyItemExists).not.toHaveBeenCalled();
    });

    it('should not validate when API throws error', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.estimateLineItem = <any>{
        estimateId: 'estimateID',
        isAssembly: true,
        catalog: Catalog.Custom,
      };
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      spyOn(estimateLineItemService, 'assemblyItemExists').and.returnValue(throwError('Error'));

      let emittedValue;
      const result = component.uniqueAssemblyDescriptionValidatorFn(<any>{ value: 'DESCRIPTION' });
      result.subscribe((value) => (emittedValue = value));

      expect(emittedValue).toBeNull();
      expect(estimateLineItemService.assemblyItemExists).toHaveBeenCalled();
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
      });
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
      spyOnProperty(component, 'quantityControl').and.returnValue(quantityForm);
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
      spyOnProperty(component, 'quantityControl').and.returnValue(quantityForm);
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
      spyOnProperty(component, 'quantityControl').and.returnValue(quantityForm);
      fixture.detectChanges();
      quantityForm.valueChanges.next(2);

      fixture.detectChanges();

      const submitButton = fixture.debugElement.query(By.css('#submitButton')).nativeElement as HTMLButtonElement;

      expect(submitButton.disabled).toBeFalsy();
    });
  });

  describe('Assemblies', () => {
    beforeEach(() => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.selectedLineItem$ = of(<any>{ isAssembly: true });
    });

    it('should not show option to switch automatic fittings if estimate line item is assembly', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      fixture.componentInstance.viewType = ContentViewType.UK;
      fixture.componentInstance.isOpen = true;
      fixture.componentInstance.estimateLineItem = <any>{ isAssembly: true };

      fixture.detectChanges();

      const automaticFittingsToggle = fixture.debugElement.query(By.css('#automaticFittingsToggle'));
      expect(automaticFittingsToggle).toBeFalsy();
      expect(fixture.componentInstance.showAutomaticFittings).toBe(false);
    });

    describe('Assembly details', () => {
      it('should NOT show assembly details when the current line item is not assembly item', () => {
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.selectedLineItem$ = of(<any>{ isAssembly: false });

        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;
        component.isOpen = true;
        fixture.detectChanges();

        const assemblyDetailsComponent = fixture.debugElement.query(By.directive(AssemblyDetailsComponent));
        expect(assemblyDetailsComponent).toBeNull();
      });

      it('should show assembly details section when the current line item is an assembly', () => {
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.selectedLineItem$ = of(<any>{
          isAssembly: true,
          children: <any>[
            {
              id: '1',
            },
          ],
        });

        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;
        component.isOpen = true;
        fixture.detectChanges();

        const assemblyDetailsComponent = fixture.debugElement
          .query(By.directive(AssemblyDetailsComponent))
          .injector.get(AssemblyDetailsComponent);

        expect(assemblyDetailsComponent).not.toBeNull();
        expect(assemblyDetailsComponent.assemblyItems).toEqual(<any>[{ id: '1' }]);
      });

      it('should refresh the assembly details when the assembly line item has been updated with a new quantity', () => {
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        const lineItemSubject = new ReplaySubject<EstimateLineItem>(1);
        estimateTakeoffFacade.selectedLineItem$ = lineItemSubject.asObservable();
        const lineItem = <any>{
          isAssembly: true,
          quantity: 10,
          children: <any>[{ id: '1' }],
        };
        lineItemSubject.next(lineItem);

        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;

        component.isOpen = true;
        fixture.detectChanges();

        // Act
        lineItemSubject.next({ ...lineItem, quantity: 100 });
        fixture.detectChanges();

        const assemblyDetailsComponent = fixture.debugElement
          .query(By.directive(AssemblyDetailsComponent))
          .injector.get(AssemblyDetailsComponent);

        // Assert
        expect(assemblyDetailsComponent.assemblyQuantity).toEqual(100);
      });

      it('should update the assembly item in state when the assembly item is changed', () => {
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.updateAssemblyItem = jasmine.createSpy('updateAssemblyItem');

        const subject = TestBed.createComponent(TakeoffAddItemComponent).componentInstance;
        const assemblyItem = <any>{ id: '1', quantity: 2 };
        subject.onAssemblyItemChanged(assemblyItem);

        expect(estimateTakeoffFacade.updateAssemblyItem).toHaveBeenCalledWith(assemblyItem);
      });

      it('should delete the assembly item in state when the delete assembly item is clicked', () => {
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.deleteAssemblyItem = jasmine.createSpy('deleteAssemblyItem');
        const subject = TestBed.createComponent(TakeoffAddItemComponent).componentInstance;

        const assemblyItemDeleted = <any>{ id: '1', quantity: 2 };
        subject.onDeleteAssemblyItemClicked(assemblyItemDeleted);

        expect(estimateTakeoffFacade.deleteAssemblyItem).toHaveBeenCalledWith(assemblyItemDeleted);
      });
    });

    describe('Assembly description', () => {
      it('should add assemblyDescriptionFormControl control on form', () => {
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        estimateTakeoffFacade.selectedLineItem$ = of(<any>{ isAssembly: true });

        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;

        fixture.detectChanges();

        expect(component.assemblyDescriptionControl).toBeTruthy();
      });

      it('should fail validation when a description is not specified', () => {
        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const errors = component.assemblyDescriptionControl.validator(<any>{ value: undefined });
        expect(errors).toEqual({ required: true });
      });

      it('should fail validation when a description is too long', () => {
        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const errors = component.assemblyDescriptionControl.validator(<any>{ value: 'x'.repeat(101) });
        expect(errors).toEqual({ maxlength: { requiredLength: 100, actualLength: 101 } });
      });

      it('should pass validation when a description is specified', () => {
        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;
        component.isOpen = true;
        fixture.detectChanges();

        const errors = component.assemblyDescriptionControl.validator(<any>{ value: 'Assembly description' });
        expect(errors).toEqual(null);
      });

      it('should ONLY set the description value when the item is an assembly', async () => {
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
        const lineItemSource = new Subject<any>();
        estimateTakeoffFacade.selectedLineItem$ = lineItemSource.asObservable(); //of(<any>{ isAssembly: true, itemDescription: 'description' });
        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;
        component.isOpen = true;
        const descriptionControlStub = new FormControl(null, []);
        descriptionControlStub.setValue = jasmine.createSpy('setValue');
        spyOnProperty(component, 'assemblyDescriptionControl').and.returnValue(descriptionControlStub);

        fixture.detectChanges();

        lineItemSource.next({ isAssembly: true, itemDescription: 'assembly-description' });
        lineItemSource.next({ isAssembly: false, itemDescription: 'item-description' });

        expect(descriptionControlStub.setValue).toHaveBeenCalledTimes(1);
        expect(descriptionControlStub.setValue).toHaveBeenCalledWith('assembly-description');
      });
    });

    describe('Assembly Item Search', () => {
      it('should show the search assembly item panel when the add assembly item option is clicked', () => {
        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.onAddAssemblyItemClicked();
        fixture.detectChanges();

        const asemblyItemSearch = fixture.debugElement
          .query(By.directive(TakeoffAssemblyItemSearchComponent))
          .injector.get(TakeoffAssemblyItemSearchComponent);

        expect(asemblyItemSearch).not.toBeNull();
      });

      it('should hide the search assembly item panel when the user closes the search', () => {
        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;
        component.isAssemblyItemSearchVisible = true;
        fixture.detectChanges();

        const asemblyItemSearch = fixture.debugElement
          .query(By.directive(TakeoffAssemblyItemSearchComponent))
          .injector.get(TakeoffAssemblyItemSearchComponent);

        asemblyItemSearch.closeAssemblyItemSearch.emit();
        fixture.detectChanges();

        const asemblyItemSearchElement = fixture.debugElement.query(By.directive(TakeoffAssemblyItemSearchComponent));

        expect(asemblyItemSearchElement).toBeNull();
      });
    });
  });

  describe('Quantity', () => {
    it('should set allow-zero-quantity property to true of item quantity component, when selected item is not an assembly', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.estimateLineItem = <any>{ itemDescription: 'Item description', isAssembly: false };
      component.isOpen = true;
      fixture.detectChanges();

      const customItemComponent = fixture.debugElement.query(By.directive(ItemQuantityComponent));
      expect((customItemComponent.nativeElement as HTMLElement).getAttribute('ng-reflect-allow-zero-quantity')).toEqual(
        'true'
      );
    });

    it('should set allow-zero-quantity property to false of item quantity component, when selected item is an assembly', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.estimateLineItem = <any>{ itemDescription: 'Item description', isAssembly: true };
      component.isOpen = true;
      fixture.detectChanges();

      const customItemComponent = fixture.debugElement.query(By.directive(ItemQuantityComponent));
      expect((customItemComponent.nativeElement as HTMLElement).getAttribute('ng-reflect-allow-zero-quantity')).toEqual(
        'false'
      );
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
});
