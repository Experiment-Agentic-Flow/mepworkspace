import { TranslocoTestingModule } from '@ngneat/transloco';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';

import { ItemQuantityComponent } from './item-quantity.component';
import {Component, EventEmitter, Input, Output } from '@angular/core';
import { NumberTypes, TranslocoLocaleService } from '@ngneat/transloco-locale';

@Component({ selector: 'mep-measure-type', template: '' })
class MockMeasureTypeComponent {
  @Input() selectedMeasureType: any;
  @Input() title: any;
  @Input() isDisabled: any;
  @Output() measureTypeChanged: EventEmitter<any> = new EventEmitter<any>();
}

describe('ItemQuantityComponent', () => {
  let component: ItemQuantityComponent;
  let fixture: ComponentFixture<ItemQuantityComponent>;

  // create new instance of FormBuilder
  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(async(() => {
    const translocoLocaleServiceStub = {
      localizeNumber() {},
    };
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ItemQuantityComponent, MockMeasureTypeComponent],
      providers: [FormBuilder, { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: TranslocoLocaleService, useFactory: () => translocoLocaleServiceStub }
      ]
    }).compileComponents();

    const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
    spyOn(translocoLocaleService, 'localizeNumber').and.callFake(
      (value: any, type: NumberTypes, locale?: string, options?: Intl.NumberFormatOptions) => {
        return `${value}.${'0'.padEnd(options.minimumFractionDigits, '0')}`;
      }
    );
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemQuantityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit measureTypeChanged when onMeasureTypeChanged is called', () => {
    const measureSpy = spyOn(component.measureTypeChanged, 'emit');

    component.onMeasureTypeChanged('test');

    expect(measureSpy).toHaveBeenCalledWith('test');
  });

  it('should set quantityNumericRepresentation upon setting value', () => {
    component.quantityNumericRepresentation = 0;

    component.value = 1;

    expect(component.quantityNumericRepresentation).toBe(1.0);
  });

  it('should set quantityNumericRepresentation upon setting value even if quantity is falsy', () => {
    component.quantityNumericRepresentation = 0;

    component.quantityForm = new FormBuilder().group({});
    component.value = 1;

    expect(component.quantity).toBeFalsy();
    expect(component.quantityNumericRepresentation).toBe(1);
  });

  it('should set undefined for quantity if quantityForm is falsy', () => {
    component.quantityForm = null;

    expect(component.quantity).toBeUndefined();
  });

  it('should emit an event when the form is submitted', () => {
    component.quantityNumericRepresentation = 1;
    const quantitySubmittedSpy = spyOn(component.quantitySubmitted, 'emit');

    component.onFormSubmit();

    expect(quantitySubmittedSpy).toHaveBeenCalledWith(1);
  });

  it('should not emit a form submit event when the form is invalid', () => {
    component.quantityNumericRepresentation = 99999999999999999999999;
    const quantitySubmittedSpy = spyOn(component.quantitySubmitted, 'emit');

    component.onFormSubmit();

    expect(quantitySubmittedSpy).not.toHaveBeenCalled();
  });

  it('should emit a quantity edited event when the user inputed value is valid', () => {
    component.quantity.setValue('1.0');
    const quantityEditedSpy = spyOn(component.quantityEdited, 'emit');

    component.emitCurrentQuantity();

    expect(component.quantityNumericRepresentation).toEqual(1);
    expect(quantityEditedSpy).toHaveBeenCalledWith(1);
  });

  it('should not emit a quantity edited event when the user inputed value is invalid', () => {
    component.quantity.setValue(99999999999999999999999);
    const quantityEditedSpy = spyOn(component.quantityEdited, 'emit');

    component.emitCurrentQuantity();

    expect(component.quantityNumericRepresentation).not.toEqual(component.quantity.value);
    expect(quantityEditedSpy).not.toHaveBeenCalled();
  });

  it('should emit a quantity edited event with value 0 when the input field is empty', () => {
    component.quantity.setValue('');
    const quantityEditedSpy = spyOn(component.quantityEdited, 'emit');

    component.emitCurrentQuantity();

    expect(quantityEditedSpy).toHaveBeenCalledWith(0);
  });

  it('should emit a quantity cleared event when the input field is cleared', () => {
    component.quantity.setValue('15');
    const quantityClearedSpy = spyOn(component.quantityCleared, 'emit');

    component.clearQuantityInput();

    expect(quantityClearedSpy).toHaveBeenCalled();
  });

  it('should not emit a quantity cleared event when the input field is cleared with emitClearEvent = false', () => {
    component.quantity.setValue('');
    const quantityClearedSpy = spyOn(component.quantityCleared, 'emit');

    component.clearQuantityInput(false);

    expect(quantityClearedSpy).not.toHaveBeenCalled();
  });


  it('should emit a form canceled event', () => {
    const cancelFormSpy = spyOn(component.cancelFormEvent, 'emit');

    component.cancelForm();

    expect(cancelFormSpy).toHaveBeenCalled();
  });

  it('should clear the form input', () => {
    component.clearQuantityInput();

    expect(component.quantity.value).toEqual(null);
  });

  it('onlyNumbers should call prevent default', () => {
    const event = { key: '+', preventDefault() {} } as KeyboardEvent;
    const spy = spyOn(event, 'preventDefault');
    component.onlyNumbers(event);
    fixture.detectChanges();

    expect(spy).toHaveBeenCalled();
  });

  it('onlyNumbers should not call prevent default', () => {
    const event = { key: '0', preventDefault() {} } as KeyboardEvent;
    const spy = spyOn(event, 'preventDefault');
    component.onlyNumbers(event);

    fixture.detectChanges();
    expect(spy).not.toHaveBeenCalled();
  });

  it('should format a valid quantity', () => {
    component.quantity.setValue('1');

    component.formatQuantity();

    expect(component.quantityNumericRepresentation).toEqual(1);
    expect(component.quantity.value).toEqual('1.00');
  });

  it('should not set the value of a quantity with errors', () => {
    component.quantity.setErrors({test: true})
    const setSpy = spyOn(component.quantity, 'setValue');
    const resetSpy = spyOn(component, 'clearQuantityInput');

    component.formatQuantity();

    expect(component.quantity.errors).toBeTruthy();
    expect(setSpy).not.toHaveBeenCalled();
  });

  it('should reset the numeric representation if the value if not a number', () => {
    component.quantity.setValue('abc');

    component.formatQuantity();

    expect(component.quantityNumericRepresentation).toEqual(undefined);
  });

  it('should use default value for formattedQuantity if the quantity form property if undefined', () => {
    component.quantity.setValue(undefined);

    component.formatQuantity();

    expect(component.quantityNumericRepresentation).toEqual(undefined);
  });

  it('should return undefined if the form does not have a quantity key', () => {
    component.quantityForm = formBuilder.group({});

    expect(component.quantity).toEqual(undefined);
  });

  it('should call clearQuantityInput method if the quantity value is null', () => {
    const clearQuantityInputSpy = spyOn(component, 'clearQuantityInput');
    component.quantity.setValue(null);

    component.formatQuantity();

    expect(clearQuantityInputSpy).toHaveBeenCalledTimes(1);
  });

  it('should convert the quantity to a numeric representation when the user clicks on the quantity input', () => {
    component.quantityNumericRepresentation = 1111.23;

    component.onClickFormatQuantity();

    expect(component.quantity.value).toEqual(component.quantityNumericRepresentation);
  });

  it('should call emitCurrentQuantity when the quantity value changes', () => {
    const emitCurrentQuantitySpy = spyOn(component, 'emitCurrentQuantity');

    component.value = 1;

    expect(emitCurrentQuantitySpy).toHaveBeenCalledTimes(1);
  });

  it('should not emitCurrentQuantity when the quantity value is not set', () => {
    const fixture = TestBed.createComponent(ItemQuantityComponent);
    const component = fixture.componentInstance;
    const emitCurrentQuantitySpy = spyOn(component, 'emitCurrentQuantity');

    component.value = undefined;
    fixture.detectChanges();

    expect(emitCurrentQuantitySpy).toHaveBeenCalledTimes(0);
  });

  it('should not emitCurrentQuantity when the quantity value is zero', () => {
    const fixture = TestBed.createComponent(ItemQuantityComponent);
    const component = fixture.componentInstance;
    const emitCurrentQuantitySpy = spyOn(component, 'emitCurrentQuantity');

    component.value = 0;
    fixture.detectChanges();

    expect(emitCurrentQuantitySpy).toHaveBeenCalledTimes(0);
  });

  it('quantity field should have errors when the value is bigger than 9999999999.999', () => {
    const fixture = TestBed.createComponent(ItemQuantityComponent);
    const component = fixture.componentInstance;
    component.ngOnInit();
    component.quantity.setValue( 99999999999999999999999);
    component.formatQuantity();
    expect(component.quantity.errors).not.toBeNull();
    expect(component.quantity.value).toEqual(1e+23);

  });
});
