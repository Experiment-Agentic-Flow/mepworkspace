import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';

import { ItemQuantityComponent } from './item-quantity.component';
import { using } from 'jasmine-test-cases';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { MeasureTypeComponent } from '../measure-type/measure-type.component';
import { TakeoffMode } from '@hcworkspace/data-models/estimate-models';
import { TakeoffIdentifier } from '../../models/takeoff-identifier';

describe('ItemQuantityComponent', () => {
  let component: ItemQuantityComponent;
  let fixture: ComponentFixture<ItemQuantityComponent>;

  // create new instance of FormBuilder
  const formBuilder: FormBuilder = new FormBuilder();
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule],
        declarations: [ItemQuantityComponent, MockComponent(MeasureTypeComponent)],
        providers: [
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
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

  it('should set value if takeoff mode is "existing item" and parent form is "add item"', () => {
    component.parentId = TakeoffIdentifier.AddItem;
    component.takeoffMode = TakeoffMode.ExistingCustomItem;
    const setSpy = spyOn(component.quantity ,'setValue');
    component.quantityNumericRepresentation = 0;

    component.value = 1;

    expect(component.quantityNumericRepresentation).toBe(1.0);
    expect(setSpy).toHaveBeenCalled();
  });


  it('should not set value if takeoff mode is "existing item" and the parent form is not "add item"', () => {
    component.parentId = TakeoffIdentifier.AddCustomItemGraphical;
    component.takeoffMode = TakeoffMode.ExistingCustomItem;
    const setSpy = spyOn(component.quantity ,'setValue');
    component.quantityNumericRepresentation = 0;

    component.value = 1;

    expect(component.quantityNumericRepresentation).toBe(0);
    expect(setSpy).not.toHaveBeenCalled();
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

  it('should set quantity value to undefined when form submitted is valid', () => {
    component.quantityNumericRepresentation = 2;
    const quantitySetValueSpy = spyOn(component.quantity, 'setValue');

    component.onFormSubmit();

    expect(quantitySetValueSpy).toHaveBeenCalledWith(undefined);
  });
  
  it('should emit a quantity edited event with user input value when the form is valid and quantity value is not null', () => {
    const quantityEditedSpy = spyOn(component.quantityEdited, 'emit');

    component.quantityNumericRepresentation = 123;
    component.quantity.setValue(123);
    component.emitValue();

    expect(quantityEditedSpy).toHaveBeenCalledWith(123);
  });

  it('should not emit a quantity edited event when the form is not valid', () => {
    const quantityEditedSpy = spyOn(component.quantityEdited, 'emit');

    component.quantity.setValue(99999999999999999999999);
    component.emitValue();

    expect(quantityEditedSpy).not.toHaveBeenCalled();
  });

  it('should emit 0 when the quantity value is null', () => {
    const quantityEditedSpy = spyOn(component.quantityEdited, 'emit');

    component.quantity.setValue(null);
    component.emitValue();

    expect(quantityEditedSpy).toHaveBeenCalledWith(0);
  });

  describe('onValueChanged', () => {
    it('should change quantityNumericRepresentation and quantityInput when event value is null and previous value is not null', () => {
      const event = { value: null, previousValue: 123 };
      const emitValueSpy = spyOn(component, 'emitValue');
  
      component.onValueChanged(event);
  
      expect(component.quantityNumericRepresentation).toEqual(event.value);
      expect(emitValueSpy).toHaveBeenCalled();
    });
  
    it('should change quantityNumericRepresentation and call emitValue when input value changed', () => {
      const event = { value: 123 };
      const emitValueSpy = spyOn(component, 'emitValue');
  
      component.onValueChanged(event);
  
      expect(component.quantityNumericRepresentation).toEqual(event.value);
      expect(emitValueSpy).toHaveBeenCalled();
    });
  
    
    using.cases(
      [null, undefined],
      [undefined, null],
      ["", undefined],
      [undefined,"" ],
      [null, ""],
      ["", null]
    ).it('should not call emitValue when current value and previous value are falsy', 
    (currentValue: string, previousValue: string)  => {
      const event = { value: currentValue, previousValue: previousValue };
      const emitValueSpy = spyOn(component, 'emitValue');
  
      component.onValueChanged(event);
  
      expect(emitValueSpy).not.toHaveBeenCalled();
    });
 

    using.cases(
      [null, '123'],
      [undefined, "123"],
      ["123", undefined],
      [undefined,"123" ],
      [null, "123"],
      ["123", null],
      ["123","123"]
    ).it('should call emitValue when current value or previous value is truthy', 
    (currentValue: string, previousValue: string)  => {
      const event = { value: currentValue, previousValue: previousValue };
      const emitValueSpy = spyOn(component, 'emitValue');

      component.onValueChanged(event);

      expect(emitValueSpy).toHaveBeenCalled();
    });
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

  it('should clear the form input when clearQuantityInput is called', () => {
    component.clearQuantityInput();

    expect(component.quantity.value).toEqual(null);
  });

  it('should emit quantity edited event with value 0 when clearQuantityInput is called', () => {
    const quantityEditedSpy = spyOn(component.quantityEdited, 'emit');

    component.clearQuantityInput();

    expect(quantityEditedSpy).toHaveBeenCalledWith(0);
  });

  it('should set quantityNumericRepresentation to undefined when clearQuantityInput is called', () => {
    component.clearQuantityInput();

    expect(component.quantityNumericRepresentation).toEqual(undefined);
  });

  it('should emit a quantity cleared event when clearQuantityInput is called', () => {
    component.quantity.setValue(15);
    const quantityClearedSpy = spyOn(component.quantityCleared, 'emit');

    component.clearQuantityInput();

    expect(quantityClearedSpy).toHaveBeenCalled();
  });

  it('should not emit a quantity cleared event when clearQuantityInput is called with emitClearEvent = false', () => {
    component.quantity.setValue(undefined);
    const quantityClearedSpy = spyOn(component.quantityCleared, 'emit');

    component.clearQuantityInput(false);

    expect(quantityClearedSpy).not.toHaveBeenCalled();
  });

  using
    .cases([null], [99999999999999999999999], [undefined], [-9999999999999999999999])
    .it('should check if submitQuantityForm button is disabled', (quantityValue) => {
      component.ngOnInit();
      component.quantity.setValue(quantityValue);

      fixture.detectChanges();

      const submitQuantityFormButton = fixture.debugElement.query(By.css('.submit-quantity-form'))
        .nativeElement as HTMLInputElement;

      expect(submitQuantityFormButton.disabled).toBeTruthy();
    });

  it('quantity field should be blank and does not have any default values', () => {
    component.ngOnInit();
    component.parentId = null;
    fixture.detectChanges();

    const quantityInput = fixture.debugElement.query(By.css('#quantityInput'))
      .nativeElement as HTMLInputElement;

    expect(quantityInput.innerText).toEqual('');
  });

  it('should emit an event when the form contains a negative value and is submitted', () => {
    component.quantityNumericRepresentation = -1;
    const quantitySubmittedSpy = spyOn(component.quantitySubmitted, 'emit');

    component.onFormSubmit();

    expect(quantitySubmittedSpy).toHaveBeenCalledWith(-1);
  });

  it('should check if submitQuantityForm button is enabled when quantity contains a value', () => {
    component.quantityNumericRepresentation = 1;
    component.ngOnInit();

    fixture.detectChanges();

    const submitQuantityFormButton = fixture.debugElement.query(By.css('.submit-quantity-form'))
      .nativeElement as HTMLInputElement;

    expect(submitQuantityFormButton.disabled).toBeFalsy();
  });
});
