import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormControl } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Catalog, EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType, ItemQuantityComponent } from '@hcworkspace/hcui/shared/ui';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { BusyDirective } from '@hcworkspace/utils-common';
import { NgSelectComponent } from '@ng-select/ng-select';
import { TranslocoPipe, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { using } from 'jasmine-test-cases';
import { MockComponent, MockDirective, MockPipe } from 'ng-mocks';
import { AssemblyDetailsComponent } from '../assembly-details/assembly-details.component';
import { TakeoffAddItemComponent } from './takeoff-add-item.component';

describe('TakeoffAddItemComponent', () => {
  let component: TakeoffAddItemComponent;
  let fixture: ComponentFixture<TakeoffAddItemComponent>;
  const formBuilder: FormBuilder = new FormBuilder();

  const estimateLineItem: EstimateLineItem = {
    id: '',
    catalog: Catalog.Luckins,
    catalogNumber: '',
    discountMultiplier: 1,
    estimateId: '1',
    itemId: '1',
    itemDescription: 'Test description',
    itemType: 'Test Type',
    labor: 1,
    laborTotal: 0,
    manufacturer: 'test manufacturer',
    material: 'copper',
    netPrice: 0,
    priceTotal: 0,
    priceLaborUnit: 100,
    priceLaborUnitDisplayValue: '100',
    sizeString: 'No Size',
    sizes: [],
    unitPrice: 1,
    quantity: 0,
    wbsMetadata: null,
    isAssembly: false,
  };

  const translocoPipeStub = <any>{ transform() {} };

  const mockItemQuantityComponent = <any>{
    clearQuantityInput() {},
    resetForm() {},
    quantityForm: {
      get valid() {
        return false;
      },
      reset() {},
    },
  };

  @Directive({ selector: '[cdkTrapFocus]' })
  class CdkTrapFocusStubDirective {
    @Input() cdkTrapFocus;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [
        TakeoffAddItemComponent,
        SliderPanelComponent,
        CdkTrapFocusStubDirective,
        MockDirective(SpinnerDirective),
        MockDirective(BusyDirective),
        MockDirective(SpinnerDirective),
        MockComponent(ItemQuantityComponent),
        MockComponent(AssemblyDetailsComponent),
        MockComponent(NgSelectComponent),
        MockPipe(TranslocoPipe, () => translocoPipeStub.transform()),
      ],
      providers: [
        { provide: TranslocoPipe, useFactory: () => translocoPipeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: FormBuilder, useFactory: () => formBuilder },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAddItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.itemQuantity = mockItemQuantityComponent;
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should reset the quantity form when the panel opens or closes', () => {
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

    component.ngOnChanges({ isSliderOpened: { firstChange: false } });

    expect(quantityFormInstance.reset).toHaveBeenCalled();
  });

  it('should emit measureTypeChanged when onMeasureTypeChanged is called', () => {
    const measureSpy = spyOn(component.measureTypeChanged, 'emit');

    component.onMeasureTypeChanged('test');

    expect(measureSpy).toHaveBeenCalledWith('test');
  });

  it("should emit the update item description event when it's changed", () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    const estimateLineItemDescriptionChangedSpy = spyOn(component.estimateLineItemDescriptionChanged, 'emit');
    component.estimateLineItem = <any>{ itemDescription: 'Item description' };
    component.isCustomizeAssemblyEnabled = true;
    fixture.detectChanges();

    component.assemblyDescriptionControl.setValue('New description');
    component.endEditAssemblyDescription();

    expect(estimateLineItemDescriptionChangedSpy).toHaveBeenCalledWith('New description');
  });

  it("should update the price and labor when it's emited", () => {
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
    };
    fixture.detectChanges();

    component.onQuantityEdited(1);

    expect(component.priceLaborQuantity.quantity).toEqual(1);
  });

  it('should emit when the takeoff quantity is changed', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    const estimateLineItemQuantityChanged = spyOn(component.estimateLineItemQuantityChanged, 'emit');

    component.estimateLineItem = estimateLineItem;
    fixture.detectChanges();
    component.onQuantityEdited(3);

    expect(estimateLineItemQuantityChanged).toHaveBeenCalledWith(3);
  });

  it('onFormSubmit() should create null selected node when workbreakdown is null', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    const estimateLineItemSubmittedSpy = spyOn(component.estimateLineItemSubmitted, 'emit');

    component.estimateLineItem = estimateLineItem;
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
    };
    fixture.detectChanges();
    component.itemQuantity = mockItemQuantityComponent;

    const expectedNode: WbsNode = { id: null, treeId: null, nodeName: null, forestId: null };
    component.itemForm = new FormBuilder().group({
      ...component.estimateLineItem,
      workBreakdown: null,
    });

    component.quantity = 1;
    spyOnProperty(component.itemQuantity.quantityForm, 'valid').and.returnValue(true);

    component.onFormSubmit();

    expect(estimateLineItemSubmittedSpy).toHaveBeenCalledWith({
      estimateItem: component.estimateLineItem,
      node: expectedNode,
    });
  });

  it('should update the labor and price when estimateLineItem changes', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;

    component.estimateLineItem = {
      ...estimateLineItem,
      unitPrice: 10,
      labor: 10,
      quantity: 10,
      priceLaborUnitDisplayValue: '10 M',
      priceLaborUnit: 10,
    };
    fixture.detectChanges();

    component.ngOnChanges({});

    expect(component.priceLaborQuantity.labor.labor).toEqual(10);
    expect(component.priceLaborQuantity.price.price).toEqual(10);
    expect(component.priceLaborQuantity.priceLaborUnit).toEqual(10);
    expect(component.priceLaborQuantity.priceLaborUnitDisplayValue).toEqual('10 M');
    expect(component.priceLaborQuantity.quantity).toEqual(10);
  });

  it('should close the slider when the form is canceled', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    const formCanceledSpy = spyOn(component.formCanceled, 'emit');
    fixture.detectChanges();

    component.onCancelForm();
    component.shouldDeselectRow.subscribe((response) => {
      expect(response).toBe(true);
    });

    expect(formCanceledSpy).toHaveBeenCalled();
  });

  it('should emit estimateLineItemQuantityCleared event when quantity is cleared', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.estimateLineItemQuantityCleared, 'emit');
    component.onQuantityCleared();
    fixture.detectChanges();
    expect(component.estimateLineItemQuantityCleared.emit).toHaveBeenCalled();
  });

  it('should not show assembly details if estimate line item is not assembly item', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    component.estimateLineItem = {
      ...estimateLineItem,
    };
    component.isSliderOpened = true;
    fixture.detectChanges();

    const assemblyDetailsComponent = fixture.debugElement.query(By.directive(AssemblyDetailsComponent));
    expect(assemblyDetailsComponent).toBeNull();
  });

  it('should show assembly details section if the current estimate line item is an assembly', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    component.estimateLineItem = {
      ...estimateLineItem,
      isAssembly: true,
      children: <any>[
        {
          id: '1',
        },
      ],
    };
    component.isSliderOpened = true;
    fixture.detectChanges();

    const assemblyDetailsComponent = fixture.debugElement
      .query(By.directive(AssemblyDetailsComponent))
      .injector.get(AssemblyDetailsComponent);
    expect(assemblyDetailsComponent).not.toBeNull();
    expect(assemblyDetailsComponent.assemblyItems).toEqual(<any>[{ id: '1' }]);
  });

  it('should update the assembly details when the assembly line item has been updated with a new quantity', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    const lineItem = <any>{
      isAssembly: true,
      quantity: 10,
      children: <any>[{ id: '1' }],
    };
    component.estimateLineItem = lineItem;
    component.isSliderOpened = true;
    fixture.detectChanges();

    // Act
    component.estimateLineItem = { ...lineItem, quantity: 100 };
    component.ngOnChanges({});
    fixture.detectChanges();

    const assemblyDetailsComponent = fixture.debugElement
      .query(By.directive(AssemblyDetailsComponent))
      .injector.get(AssemblyDetailsComponent);

    // Assert
    expect(assemblyDetailsComponent.assemblyQuantity).toEqual(100);
  });

  it('should show a medium spinner when configured as busy', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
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
    component.showBusy = false;

    fixture.detectChanges();
    const sliderPanel = fixture.debugElement
      .query(By.directive(SliderPanelComponent))
      .injector.get(SliderPanelComponent);

    expect(sliderPanel.showMepBusy).toBeFalsy();
  });

  it('should add workBreakdown control on form if featureProWb is false', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    component.isFeatureProWbsEnabled = false ;

    fixture.detectChanges();

    expect(component.itemForm.controls.workBreakdown).toBeTruthy();
  });

  it('should add assemblyDescriptionFormControl control on form when isCustomizeAssemblyEnabled is true', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    component.isCustomizeAssemblyEnabled = true;

    fixture.detectChanges();

    expect(component.assemblyDescriptionControl).toBeTruthy();
  });

  it('should not add assemblyDescriptionFormControl control on form when isCustomizeAssemblyEnabled is false', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    component.isCustomizeAssemblyEnabled = false;

    fixture.detectChanges();

    expect(component.assemblyDescriptionControl).toBeFalsy();
  });

  it('should emit onManageWbsOptionClicked on onManageWbsClicked()', () => {
    spyOn(component.manageWbsOptionClicked, 'emit');

    component.onManageWbsClicked();

    expect(component.manageWbsOptionClicked.emit).toHaveBeenCalled();
  });

  describe('onFormSubmit()', () => {
    it('should not complete function if form is invalid', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.itemForm.controls['selectedSizeFormControl'].setErrors({ required: true });

      component.quantity = 3;
      component.onFormSubmit();

      component.shouldDeselectRow.subscribe((response) => {
        expect(response).toBe(true);
      });

      expect(component.isFormSubmitted).toBe(true);
    });

    it('should complete function if form is valid', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.estimateLineItem = estimateLineItem;
      component.ngOnChanges({});
      fixture.detectChanges();
      component.itemQuantity = mockItemQuantityComponent;

      spyOn(component.estimateLineItemSubmitted, 'emit');

      component.quantity = 3;
      spyOnProperty(component.itemQuantity.quantityForm, 'valid').and.returnValue(true);
      spyOnProperty(component.itemForm, 'valid').and.returnValue(true);
      component.onFormSubmit();

      component.shouldDeselectRow.subscribe((response) => {
        expect(response).toBe(true);
      });
      expect(component.estimateLineItemSubmitted.emit).toHaveBeenCalled();
    });
  });

  describe('Sizes', () => {
    it('should show the dropdown to select size from multiple sizes for an item', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.estimateLineItem = <any>{ itemId: 'Item Id' };
      component.sizes = ['size 1', 'size 2'];
      component.isSliderOpened = true;
      fixture.detectChanges();

      const sizeDropdown = fixture.debugElement.query(By.directive(NgSelectComponent));
      expect(sizeDropdown).toBeDefined();
    });

    it('should not show the size dropdown if estimate line item is undefined', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.sizes = ['size 1', 'size 2'];
      component.isSliderOpened = true;
      fixture.detectChanges();

      const sizeDropdown = fixture.debugElement.query(By.directive(NgSelectComponent));
      expect(sizeDropdown).toBeNull();
    });

    it('should not show the size dropdown if one/empty size for an item', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.estimateLineItem = <any>{ itemId: 'Item Id' };
      component.sizes = ['size 1'];
      component.isSliderOpened = true;
      fixture.detectChanges();

      const sizeDropdown = fixture.debugElement.query(By.directive(NgSelectComponent));
      expect(sizeDropdown).toBeNull();
    });

    it('should set size details to selected estimate line item if you select a size from dropdown', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.estimateLineItem = <any>{ itemId: 'Item Id' };
      component.sizes = ['size 1', 'size 2'];
      component.isSliderOpened = true;
      fixture.detectChanges();

      spyOn(component.sizeChanged, 'emit');

      const sizeDropdown = fixture.debugElement.query(By.directive(NgSelectComponent)).injector.get(NgSelectComponent);
      sizeDropdown.changeEvent.emit('size 1');

      expect(component.sizeChanged.emit).toHaveBeenCalledWith('size 1');
    });
  });

  describe('SizeString', () => {
    it('should show default non size string text if customer region is swiss', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      fixture.componentInstance.viewType = ContentViewType.Swiss;
      fixture.componentInstance.isSliderOpened = true;

      fixture.detectChanges();

      const sizeString = fixture.debugElement.query(By.css('#sizeString')).query(By.css('.takeoff-item-detail-content'))
        .nativeElement as HTMLDivElement;
      expect(sizeString.innerText).toEqual('--');
    });

    it('should show default non size string text if estimate line item is assembly', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      fixture.componentInstance.viewType = ContentViewType.UK;
      fixture.componentInstance.isSliderOpened = true;
      fixture.componentInstance.estimateLineItem = <any>{ isAssembly: true };

      fixture.detectChanges();

      const sizeString = fixture.debugElement.query(By.css('#sizeString')).query(By.css('.takeoff-item-detail-content'))
        .nativeElement as HTMLDivElement;
      expect(sizeString.innerText).toEqual('--');
    });

    it('should show default non size string text if estimate line item is not defined', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      fixture.componentInstance.viewType = ContentViewType.UK;
      fixture.componentInstance.isSliderOpened = true;

      fixture.detectChanges();

      const sizeString = fixture.debugElement.query(By.css('#sizeString')).query(By.css('.takeoff-item-detail-content'))
        .nativeElement as HTMLDivElement;
      expect(sizeString.innerText).toEqual('--');
    });

    it("should show default non size string text if estimate line item's size string is empty/whitespace", () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      fixture.componentInstance.viewType = ContentViewType.UK;
      fixture.componentInstance.estimateLineItem = <any>{ sizeString: '   ' };
      fixture.componentInstance.isSliderOpened = true;

      fixture.detectChanges();

      const sizeString = fixture.debugElement.query(By.css('#sizeString')).query(By.css('.takeoff-item-detail-content'))
        .nativeElement as HTMLDivElement;
      expect(sizeString.innerText).toEqual('--');
    });

    it("should show default non size string text if estimate line item's size string is 'No Size'", () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      fixture.componentInstance.viewType = ContentViewType.UK;
      fixture.componentInstance.estimateLineItem = <any>{ sizeString: 'No Size' };
      fixture.componentInstance.isSliderOpened = true;

      fixture.detectChanges();

      const sizeString = fixture.debugElement.query(By.css('#sizeString')).query(By.css('.takeoff-item-detail-content'))
        .nativeElement as HTMLDivElement;
      expect(sizeString.innerText).toEqual('--');
    });

    it('should show appropriate size string', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      fixture.componentInstance.viewType = ContentViewType.UK;
      fixture.componentInstance.estimateLineItem = <any>{ sizeString: '1*1*1' };
      fixture.componentInstance.isSliderOpened = true;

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
      fixture.componentInstance.isSliderOpened = true;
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
      fixture.componentInstance.isSliderOpened = true;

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
      fixture.componentInstance.isSliderOpened = true;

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
      fixture.componentInstance.isSliderOpened = true;

      fixture.detectChanges();

      const catalogNumber = fixture.debugElement
        .query(By.css('#catalogNumber'))
        .query(By.css('.takeoff-item-detail-content')).nativeElement as HTMLDivElement;
      expect(catalogNumber.innerText).toEqual('Catalog Number');
    });
  });

  describe('sizeRequiredValidator', () => {
    it('should return required error on control having no value', () => {
      const control = new FormControl(null);
      component.sizes = ['size1', 'size2'];

      const result = component.sizeRequiredValidator(control);

      expect(result).toEqual({ required: true });
    });

    using
      .cases([[null]], [['size']])
      .it('should not display required error without many sizes that require a dropdown', (sizesArray) => {
        const control = new FormControl(null);
        component.sizes = sizesArray;

        const result = component.sizeRequiredValidator(control);

        expect(result).toEqual(null);
      });
  });

  describe('onAssemblyItemChanged', () => {
    it('should emit assemblyItemChanged event while onAssemblyItemChanged', () => {
      const subject = TestBed.createComponent(TakeoffAddItemComponent).componentInstance;

      const spyItemChanged = spyOn(subject.assemblyItemChanged, 'emit');

      const assemblyItem = { id: '1', quantity: 2 } as EstimateLineItem;

      subject.onAssemblyItemChanged(assemblyItem);

      expect(spyItemChanged).toHaveBeenCalledWith(assemblyItem);
    });
  });

  describe('onDeleteAssemblyItemClicked', () => {
    it('should emit deleteAssemblyItemClicked event while onDeleteAssemblyItemClicked', () => {
      const subject = TestBed.createComponent(TakeoffAddItemComponent).componentInstance;

      const spyItemChanged = spyOn(subject.deleteAssemblyItemClicked, 'emit');

      const assemblyItemDeleted = { id: '1', quantity: 2 } as EstimateLineItem;

      subject.onDeleteAssemblyItemClicked(assemblyItemDeleted);

      expect(spyItemChanged).toHaveBeenCalledWith(assemblyItemDeleted);
    });
  });

  describe('onAddAssemblyItemClicked', () => {
    it('should emit an addAssemblyItemClicked event', () => {
      const subject = TestBed.createComponent(TakeoffAddItemComponent).componentInstance;
      const spyAddAssemblyItemClicked = spyOn(subject.addAssemblyItemClicked, 'emit');

      subject.onAddAssemblyItemClicked();

      expect(spyAddAssemblyItemClicked).toHaveBeenCalled();
    });
  });

  describe('Validation', () => {
    describe('Assembly Description', () => {
      it('should fail validation when a description is not specified', () => {
        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;
        component.isCustomizeAssemblyEnabled = true;
        fixture.detectChanges();

        const errors = component.assemblyDescriptionControl.validator(<any>{ value: undefined });
        expect(errors).toEqual({ required: true });
      });

      it('should fail validation when a description is too long', () => {
        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;
        component.isCustomizeAssemblyEnabled = true;
        fixture.detectChanges();

        const errors = component.assemblyDescriptionControl.validator(<any>{ value: 'x'.repeat(101) });
        expect(errors).toEqual({ maxlength: { requiredLength: 100, actualLength: 101 } });
      });

      it('should pass validation when a description is specified', () => {
        const fixture = TestBed.createComponent(TakeoffAddItemComponent);
        const component = fixture.componentInstance;
        component.isCustomizeAssemblyEnabled = true;
        fixture.detectChanges();

        const errors = component.assemblyDescriptionControl.validator(<any>{ value: 'Assembly description' });
        expect(errors).toEqual(null);
      });
    });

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

  describe('onSliderOpen()', () => {
    it('should call setFocus on the itemQuantity component if isSliderOpen is true', () => {
      component.itemQuantity = <any>{
        setFocus() {},
      };
      const setFocusSpy = spyOn(component.itemQuantity, 'setFocus');

      component.onSliderOpen();

      expect(setFocusSpy).toHaveBeenCalled();
    });
  });

  describe('Submit button', () => {
    it('should be disabled when a quantity value has not been entered', () => {
      spyOnProperty(component, 'quantityControl').and.returnValue({ value: null });

      fixture.detectChanges();

      expect(component.submitDisabled).toBeTruthy();
    });

    it('should be disabled when the form is invalid', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.sizes = ['size-1', 'size-2'];
      fixture.detectChanges();

      spyOnProperty(component, 'quantityControl').and.returnValue({ value: 1 });
      spyOnProperty(component.itemForm, 'invalid').and.returnValue(true);
      fixture.detectChanges();

      expect(component.submitDisabled).toBeTruthy();
    });

    it('should be enabled when a quantity has been entered and the form is valid', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.sizes = ['size-1', 'size-2'];
      fixture.detectChanges();

      spyOnProperty(component, 'quantityControl').and.returnValue({ value: 1 });
      spyOnProperty(component.itemForm, 'invalid').and.returnValue(false);
      fixture.detectChanges();

      expect(component.submitDisabled).toBeFalsy();
    });
  });

  describe('Quantity', () => {
    it('should set allow-zero-quantity property to true of item quantity component, when selected item is not an assembly', () => {
      const fixture = TestBed.createComponent(TakeoffAddItemComponent);
      const component = fixture.componentInstance;
      component.estimateLineItem = <any>{ itemDescription: 'Item description', isAssembly: false };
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
      fixture.detectChanges();

      const customItemComponent = fixture.debugElement.query(By.directive(ItemQuantityComponent));
      expect((customItemComponent.nativeElement as HTMLElement).getAttribute('ng-reflect-allow-zero-quantity')).toEqual(
        'false'
      );
    });
  });

  it('should add workBreakdowns control on form if featureProWb is true', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    component.isFeatureProWbsEnabled = true;

    fixture.detectChanges();

    expect(component.itemForm.controls.workBreakdowns).toBeTruthy();
  });
});
