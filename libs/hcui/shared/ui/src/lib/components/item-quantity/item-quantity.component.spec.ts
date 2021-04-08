import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';

import { ItemQuantityComponent } from './item-quantity.component';
import { Component, EventEmitter, Input, Output } from '@angular/core';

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

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [FormsModule, ReactiveFormsModule],
        declarations: [ItemQuantityComponent, MockMeasureTypeComponent],
        providers: [
          // FormBuilder,
          // { provide: FormBuilder, useFactory: () => formBuilder },
        ],
      }).compileComponents();
    })
  );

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

  it('should emit a quantity edited event when the user input value is valid', () => {
    const quantityEditedSpy = spyOn(component.quantityEdited, 'emit');
    component.quantityNumericRepresentation = 123;
    component.quantity.setValue(123);
    component.emitValue();
    expect(quantityEditedSpy).toHaveBeenCalledWith(123);
  });

  it('should emit 0 when the user input value is invalid', () => {
    const quantityEditedSpy = spyOn(component.quantityEdited, 'emit');
    component.quantity.setValue(99999999999999999999999);
    component.emitValue();
    expect(quantityEditedSpy).toHaveBeenCalledWith(0);
  });

  it('should emit 0 when the user input value is undefined', () => {
    const quantityEditedSpy = spyOn(component.quantityEdited, 'emit');
    component.quantity.setValue(undefined);
    component.emitValue();
    expect(quantityEditedSpy).toHaveBeenCalledWith(0);
  });

  it('should change quantityNumericRepresentation and call emitValue when input value changed', () => {
    const event = { value: 123 };
    const emitValueSpy = spyOn(component, 'emitValue');
    component.onValueChanged(event);
    expect(component.quantityNumericRepresentation).toEqual(event.value);
    expect(emitValueSpy).toHaveBeenCalled();
  });
  it('should emit a quantity edited event with value 0 when the input field focus is lost and input value is 0', () => {
    component.quantityNumericRepresentation = 0;
    component.quantity.setValue(component.quantityNumericRepresentation);
    const quantityEditedSpy = spyOn(component.quantityEdited, 'emit');
    component.onFocusOut();
    expect(quantityEditedSpy).toHaveBeenCalledWith(0);
  });

  it('should emit a quantity cleared event when the input field value is 0 and focus is lost', () => {
    component.quantityNumericRepresentation = 0;
    component.quantity.setValue(component.quantityNumericRepresentation);
    const quantityClearedSpy = spyOn(component.quantityCleared, 'emit');
    component.onFocusOut();
    expect(quantityClearedSpy).toHaveBeenCalled();
  });

  it('should reset the form when the input field value is 0 and focus is lost', () => {
    component.quantityNumericRepresentation = 0;
    component.quantity.setValue(component.quantityNumericRepresentation);
    const quantityFormReset = spyOn(component.quantityForm, 'reset');
    component.onFocusOut();
    expect(quantityFormReset).toHaveBeenCalled();
  });

  it('should set the input value to undefined when the input field value is 0 and focus is lost', () => {
    component.quantityNumericRepresentation = 0;
    component.quantity.setValue(component.quantityNumericRepresentation);
    component.onFocusOut();
    expect(component.quantityNumericRepresentation).toEqual(undefined);
  });

  it('should emit a form canceled event', () => {
    const cancelFormSpy = spyOn(component.cancelFormEvent, 'emit');
    component.cancelForm();
    expect(cancelFormSpy).toHaveBeenCalled();
  });

  it('should return undefined if the form does not have a quantity key', () => {
    component.quantityForm = formBuilder.group({});
    expect(component.quantity).toEqual(undefined);
  });

  it('quantity field should have errors when the value is greater than 999999999999999', () => {
    const fixture = TestBed.createComponent(ItemQuantityComponent);
    const component = fixture.componentInstance;
    component.ngOnInit();
    component.quantity.setValue(99999999999999999999999);
    expect(component.quantity.errors).not.toBeNull();
  });

  it('quantity field should have errors when the value is less than -999999999999999', () => {
    const fixture = TestBed.createComponent(ItemQuantityComponent);
    const component = fixture.componentInstance;
    component.ngOnInit();
    component.quantity.setValue(-99999999999999999999999);
    expect(component.quantity.errors).not.toBeNull();
  });

  it('should reset the form and quantity value when the form is cancelled', () => {
    const fixture = TestBed.createComponent(ItemQuantityComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.value = 123;
    fixture.detectChanges();

    component.cancelForm();
    fixture.detectChanges();

    expect(component.quantity.value).toEqual(null);
    expect(component.quantityNumericRepresentation).toEqual(undefined);
  });

});
