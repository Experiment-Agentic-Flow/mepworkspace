import { TranslocoTestingModule } from '@ngneat/transloco';
import { DecimalPipe } from '@angular/common';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';

import { TakeoffItemQuantityComponent } from './takeoff-item-quantity.component';

describe('TakeofitemQuantityComponent', () => {
  let component: TakeoffItemQuantityComponent;
  let fixture: ComponentFixture<TakeoffItemQuantityComponent>;

  // create new instance of FormBuilder
  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [TakeoffItemQuantityComponent],
      providers: [DecimalPipe, FormBuilder, { provide: FormBuilder, useFactory: () => formBuilder }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffItemQuantityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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
    component.quantity.setValue('1.0');

    component.formatQuantity();

    expect(component.quantityNumericRepresentation).toEqual(1);
    expect(component.quantity.value).toEqual('1.0');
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

  //TODO: find why karma has issues when calling this function with provided parameters
  xit('should not set the quantity if there are errors', () => {
    component.quantity.setValue(99999999999999999999999);

    component.formatQuantity();

    expect(component.quantity.value).not.toEqual(99999999999999999999999);
  });

  it('should return undefined if the form does not have a quantity key', () => {
    component.quantityForm = formBuilder.group({});

    expect(component.quantity).toEqual(undefined);
  });
});
