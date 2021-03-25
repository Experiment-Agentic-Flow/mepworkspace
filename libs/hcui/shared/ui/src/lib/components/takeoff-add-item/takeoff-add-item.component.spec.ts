import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Catalog, EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType, ItemQuantityComponent, PricingLaborComponent } from '@hcworkspace/hcui/shared/ui';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { BusyDirective } from '@hcworkspace/utils-common';
import { TranslocoPipe, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockDirective, MockPipe } from 'ng-mocks';
import { AssemblyDetailsComponent } from '../assembly-details/assembly-details.component';
import { SliderPanelComponent } from '../slider-panel/slider-panel.component';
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

  const mockItemQuantityComponent = {
    clearQuantityInput() {},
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
        MockDirective(BusyDirective),
        MockDirective(SpinnerDirective),
        MockComponent(ItemQuantityComponent),
        MockComponent(PricingLaborComponent),
        MockComponent(AssemblyDetailsComponent),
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
    component.itemQuantity = mockItemQuantityComponent;
    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should emit measureTypeChanged when onMeasureTypeChanged is called', () => {
    const measureSpy = spyOn(component.measureTypeChanged, 'emit');

    component.onMeasureTypeChanged('test');

    expect(measureSpy).toHaveBeenCalledWith('test');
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

  it('should update the quantity when the form is submitted', () => {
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
    const expectedNode: WbsNode = { nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834' };
    component.itemForm = new FormBuilder().group({
      ...estimateLineItem,
      workBreakdown: expectedNode,
    });

    const quantity = 1;
    component.onTakeoffItemSubmitted(quantity);

    expect(component.estimateLineItem.labor).toEqual(component.priceLaborQuantity.labor.labor);
    expect(component.estimateLineItem.unitPrice).toEqual(component.priceLaborQuantity.price.price);
    expect(component.estimateLineItem.quantity).toEqual(quantity);
    expect(component.estimateLineItem.priceLaborUnit).toEqual(component.priceLaborQuantity.priceLaborUnit);
    expect(component.estimateLineItem.priceLaborUnitDisplayValue).toEqual(
      component.priceLaborQuantity.priceLaborUnitDisplayValue
    );
    expect(estimateLineItemSubmittedSpy).toHaveBeenCalledWith({
      estimateItem: component.estimateLineItem,
      node: expectedNode,
    });
  });

  it('onTakeoffItemSubmitted() should create null selected node when workbreakdown is null', () => {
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

    const expectedNode: WbsNode = { id: null, treeId: null, nodeName: null, forestId: null };
    component.itemForm = new FormBuilder().group({
      ...component.estimateLineItem,
      workBreakdown: null,
    });
    const quantity = 1;
    component.onTakeoffItemSubmitted(quantity);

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

    component.ngOnChanges();

    expect(component.priceLaborQuantity.labor.labor).toEqual(10);
    expect(component.priceLaborQuantity.price.price).toEqual(10);
    expect(component.priceLaborQuantity.priceLaborUnit).toEqual(10);
    expect(component.priceLaborQuantity.priceLaborUnitDisplayValue).toEqual('10 M');
    expect(component.priceLaborQuantity.quantity).toEqual(10);
  });

  it('should not update the labor and price when estimateLineItem is undefined', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;

    component.estimateLineItem = undefined;

    component.ngOnChanges();

    expect(component.priceLaborQuantity).toEqual({
      price: {
        price: 0,
      },
      labor: {
        labor: 0,
      },
      quantity: 0,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    });
  });

  it('should close the slider when the form is canceled', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    const formCanceledSpy = spyOn(component.formCanceled, 'emit');
    fixture.detectChanges();

    component.onCancelForm();

    expect(formCanceledSpy).toHaveBeenCalled();
  });

  it('shoud return the correct contentViewType value from the enum', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.contentViewType.UK).toEqual(ContentViewType.UK);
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

  it('should set alive to false when component is destroyed', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnDestroy();

    expect(component.alive).toEqual(false);
  });

  it('should call clearQuantityInput() when estimateLineItem changes and quantity is null', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    component.itemQuantity = mockItemQuantityComponent;

    const itemQuantitySpy = spyOn(component.itemQuantity, 'clearQuantityInput');

    component.estimateLineItem = {
      ...estimateLineItem,
      quantity: null,
    };

    component.ngOnChanges();

    expect(itemQuantitySpy).toHaveBeenCalledTimes(1);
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

  it('should show assembly details if estimate line item is assembly item', () => {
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

  it('should update the assembly details as the assembly quantity is changed', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    component.estimateLineItem = <any>{
      isAssembly: true,
      children: <any>[{ id: '1' }],
    };
    component.isSliderOpened = true;
    component.priceLaborQuantity = <any>{ quantity: 10 };
    fixture.detectChanges();

    // Act
    component.onQuantityEdited(100);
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

  it('should add workBreakdown control on form when featureWbs is true', () => {
    const fixture = TestBed.createComponent(TakeoffAddItemComponent);
    const component = fixture.componentInstance;
    component.featureWbs = true;

    fixture.detectChanges();

    expect(component.itemForm.controls.workBreakdown).toBeTruthy();
  });

  it('should not add wbs control when featureWbs is false', () => {
    fixture = TestBed.createComponent(TakeoffAddItemComponent);
    component = fixture.componentInstance;
    component.featureWbs = false;
    fixture.detectChanges();

    expect(component.wbsNodes).toEqual(undefined);
    expect(component.itemForm.controls.workBreakdown).toBeFalsy();
  });
});
