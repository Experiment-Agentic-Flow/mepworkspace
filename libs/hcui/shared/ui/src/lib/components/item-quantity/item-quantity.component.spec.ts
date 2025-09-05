import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormBuilder, FormControl } from '@angular/forms';
import { ItemQuantityComponent } from './item-quantity.component';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent } from 'ng-mocks';
import { MeasureTypeComponent } from '../measure-type/measure-type.component';
import { TakeoffIdentifier } from '../../models/takeoff-identifier';
import { Directive, Input } from '@angular/core';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TakeoffMode } from '../../models/takeoff-mode';

@Directive({
  selector: '[readOnly]',
  standalone: false
})
class ReadOlnyStubDirective {
  @Input() readOnly;
}

@Directive({
  selector: '[formGroup]',
  standalone: false
})
class FormGroupStubDirective {
  @Input() formGroup;
}

describe('ItemQuantityComponent', () => {
  let component: ItemQuantityComponent;
  let fixture: ComponentFixture<ItemQuantityComponent>;

  // create new instance of FormBuilder
  const formBuilder: FormBuilder = new FormBuilder();
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
               defaultLang: 'en',
            }
          }),
          DevextremeTestDoublesModule
        ],
        declarations: [
          ItemQuantityComponent,
          MockComponent(MeasureTypeComponent),
          ReadOlnyStubDirective,
          FormGroupStubDirective,
        ],
        providers: [
          { provide: FormBuilder, useFactory: () => formBuilder },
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

  it('should emit measureTypeChanged when the onMeasureTypeChanged is called', () => {
    const measureSpy = jest.spyOn(component.measureTypeChanged, 'emit');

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

  it('should reset the quantity when resetForm() is called', () => {
    component.quantityNumericRepresentation = 2;
    const quantitySetValueSpy = jest.spyOn(component.quantity, 'setValue');

    const resetSpy = jest.spyOn(component.quantityForm, 'reset');
    component.resetForm();

    expect(resetSpy).toHaveBeenCalled();
    expect(component.quantityNumericRepresentation).toEqual(undefined);
  });

  it('should emit a quantity edited event with user input value when the form is valid and quantity value is not null', () => {
    const quantityEditedSpy = jest.spyOn(component.quantityEdited, 'emit');

    component.quantityNumericRepresentation = 123;
    component.quantity.setValue(123);
    component.emitValue();

    expect(quantityEditedSpy).toHaveBeenCalledWith(123);
  });

  it('should not emit a quantity edited event when the form is not valid', () => {
    const quantityEditedSpy = jest.spyOn(component.quantityEdited, 'emit');

    component.quantity.setValue(99999999999999999999999);
    component.emitValue();

    expect(quantityEditedSpy).not.toHaveBeenCalled();
  });

  it('should emit 0 when the quantity value is null', () => {
    const quantityEditedSpy = jest.spyOn(component.quantityEdited, 'emit');

    component.quantity.setValue(null);
    component.emitValue();

    expect(quantityEditedSpy).toHaveBeenCalledWith(0);
  });

  describe('quantityNumericRepresentation', () => {
    it('should be null if value is 0', () => {
      component.value = 0;
      
      expect(component.quantityNumericRepresentation).toBeNull();
    });

    it('should be real value if value is not 0', () => {
      component.value = 11.21;

      expect(component.quantityNumericRepresentation).toBe(11.21);
    });
  });
  

  describe('setFocus()', () => {
    it('should call focus on the quantity input component to reset takeoff and remove annotations', () => {
      component.quantityInput = <any>{
        instance: {
          focus() {},
        },
      };

      const quantityInputSpy = jest.spyOn(component.quantityInput.instance, 'focus');
      component.setFocus();

      expect(quantityInputSpy).toHaveBeenCalled();
    });
  });

  describe('onClearButtonClicked()', () => {
    it('should call clearQuantityInput() to reset takeoff and remove annotations', () => {
      const clearInputSpy = jest.spyOn(component, 'clearQuantityInput');
      component.onClearButtonClicked();
      expect(clearInputSpy).toHaveBeenCalled();
    });
  });

  describe('onValueChanged', () => {
    it('should blank the quantity field when the value is cleared', () => {
      const valueChangedArgs = { value: null, previousValue: 123 };
      component.quantity.setValue = jest.fn().mockName('setValue');
      component.onValueChanged(valueChangedArgs);

      expect(component.quantity.setValue).toHaveBeenCalledWith(undefined);
    });

    it('should blank the quantity field by default when the value is 0', () => {
      const valueChangedArgs = { value: null, previousValue: 123 };
      component.quantity.setValue = jest.fn().mockName('setValue');
      component.onValueChanged(valueChangedArgs);

      expect(component.quantity.setValue).toHaveBeenCalledWith(undefined);
    });

    it('should change quantityNumericRepresentation when input value is changed', () => {
      const valueChangedArgs = { value: 123 };

      component.onValueChanged(valueChangedArgs);

      expect(component.quantityNumericRepresentation).toEqual(123);
    });

    it('should emit the changed value when changes were by the user', () => {
      const valueChangedArgs = {
        value: 123,
        event: {}, // Set when value change is due to user event
      };
      const emitValueSpy = jest.spyOn(component, 'emitValue');

      component.onValueChanged(valueChangedArgs);
      expect(emitValueSpy).toHaveBeenCalled();
    });

    it('should NOT emit the value when changes were as a result of handling internal state i.e form reset, input value changed', () => {
      const valueChangedArgs = {
        value: 123,
        event: null,
      };
      const emitValueSpy = jest.spyOn(component, 'emitValue');

      component.onValueChanged(valueChangedArgs);
      expect(emitValueSpy).not.toHaveBeenCalled();
    });
    
    it('should set quantity as undefined if value is 0 and there is no previousValue and no event', () => {
      const valueChangedArgs = {
        value: 0,
        previousValue: null,
        event: null,
      };

      component.quantity.setValue(123);
      component.onValueChanged(valueChangedArgs);

      expect(component.quantity.value).toBe(undefined);
    });
  });

  it('should return undefined if the form does not have a quantity key', () => {
    component.quantityForm = formBuilder.group({});

    expect(component.quantity).toEqual(undefined);
  });

  it('quantity field should have errors when the value is greater than 999999999999999', () => {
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

  it('should show a translated range validation error message when quantity entered is not in range', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jest.fn().mockName
      ('translate')
      .mockReturnValue('')
      .mockImplementation((arg) =>'itemQuantity.quantityValidationRangeMessage')
      .mockReturnValue('translated-quantityValidationRangeMessage');
    component.quantityForm.get('quantity').markAsTouched();
    component.allowZeroQuantity = false;
    component.quantity.setValue(-99999999999999999999999);
    fixture.detectChanges();

    const quantityErrorDiv = fixture.debugElement.query(By.css('#quantityValidationError'))
      .nativeElement as HTMLElement;

    expect(quantityErrorDiv.innerHTML).toContain('translated-quantityValidationRangeMessage');
  });

  it('should clear the form input when clearQuantityInput is called', () => {
    component.clearQuantityInput();

    expect(component.quantity.value).toEqual(null);
  });

  it('should emit quantity edited event with value 0 when clearQuantityInput is called', () => {
    const quantityEditedSpy = jest.spyOn(component.quantityEdited, 'emit');

    component.clearQuantityInput();

    expect(quantityEditedSpy).toHaveBeenCalledWith(0);
  });

  it('should set quantityNumericRepresentation to undefined when clearQuantityInput is called', () => {
    component.clearQuantityInput();

    expect(component.quantityNumericRepresentation).toEqual(undefined);
  });

  it('should emit a quantity cleared event when clearQuantityInput is called', () => {
    component.quantity.setValue(15);
    const quantityClearedSpy = jest.spyOn(component.quantityCleared, 'emit');

    component.clearQuantityInput();

    expect(quantityClearedSpy).toHaveBeenCalled();
  });

  it('should not emit a quantity cleared event when clearQuantityInput is called with emitClearEvent = false', () => {
    component.quantity.setValue(undefined);
    const quantityClearedSpy = jest.spyOn(component.quantityCleared, 'emit');

    component.clearQuantityInput(false);

    expect(quantityClearedSpy).not.toHaveBeenCalled();
  });

  it('should blank the quantity field by default', () => {
    component.ngOnInit();
    component.parentId = null;
    fixture.detectChanges();

    const quantityInput = fixture.debugElement.query(By.css('#quantityInput')).nativeElement as HTMLInputElement;

    expect(quantityInput.innerHTML).toEqual('');
  });

  describe('Setting quantity value with checks for takeoff mode and parent takeoff form', () => {
    [
      { takeoffMode: TakeoffMode.NewCustomItem, parentId: TakeoffIdentifier.AddCustomItemGraphical },
      { takeoffMode: TakeoffMode.NewCustomItem, parentId: TakeoffIdentifier.AddCustomItemNonGraphical },
      { takeoffMode: TakeoffMode.ExistingCustomItem, parentId: TakeoffIdentifier.AddItem },
    ].forEach(({ takeoffMode, parentId }) => {
      it(`should set quantity value when takeoff mode is ${TakeoffMode[takeoffMode]} and parent id is "${parentId}"`, () => {
        component.parentId = parentId;
        component.takeoffMode = takeoffMode;
        const setSpy = jest.spyOn(component.quantity, 'setValue');
        component.quantityNumericRepresentation = undefined;

        component.value = 42.42;

        expect(component.quantityNumericRepresentation).toEqual(42.42);
        expect(setSpy).toHaveBeenCalled();
      });
    });

    [
      { takeoffMode: TakeoffMode.ExistingCustomItem, parentId: TakeoffIdentifier.AddCustomItemGraphical },
      { takeoffMode: TakeoffMode.ExistingCustomItem, parentId: TakeoffIdentifier.AddCustomItemNonGraphical },
      { takeoffMode: TakeoffMode.NewCustomItem, parentId: TakeoffIdentifier.AddItem },
    ].forEach(({ takeoffMode, parentId }) => {
      it(`should NOT set quantity value when takeoff mode is ${TakeoffMode[takeoffMode]} and parent id is "${parentId}"`, () => {
        component.parentId = parentId;
        component.takeoffMode = takeoffMode;
        const setSpy = jest.spyOn(component.quantity, 'setValue');
        component.quantityNumericRepresentation = Infinity;

        component.value = 111;

        expect(component.quantityNumericRepresentation).toEqual(Infinity);
        expect(setSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('notEqualsZeroValidation', () => {
    it('should show a translated validation message when the quantity entered is zero and configured not to allow zero', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate = jest.fn().mockName
        ('translate')
        .mockReturnValue('')
        .mockImplementation((arg) => 'itemQuantity.quantityZeroValidationMessage')
        .mockReturnValue('translated-quantityZeroValidationMessage');
      component.quantityForm.get('quantity').markAsTouched();
      component.allowZeroQuantity = false;
      component.quantity.setValue(0);
      fixture.detectChanges();

      const quantityErrorDiv = fixture.debugElement.query(By.css('#quantityValidationError'))
        .nativeElement as HTMLElement;

      expect(quantityErrorDiv.innerHTML).toContain('translated-quantityZeroValidationMessage');
    });

    it('should add invalid class to quantity control when zero validation error occurs', () => {
      component.quantityForm.get('quantity').markAsTouched();
      component.allowZeroQuantity = false;
      component.parentId = TakeoffIdentifier.AddItem;
      component.quantity.setValue(0);
      fixture.detectChanges();

      const quantityErrorDiv = fixture.debugElement.query(By.css('#quantityInput-takeoff-add-item'))
        .nativeElement as HTMLElement;

      expect(quantityErrorDiv.classList).toContain('invalid');
    });

    it('should return equalsZero error when control value is zero and configured not to allow zero', () => {
      component.allowZeroQuantity = false;
      const control = new FormControl(0);
      const result = component.notEqualsZeroValidation(control);

      expect(result).toEqual({ equalsZero: true });
    });

    it('should NOT show validation message when quantity is not zero and configured not to allow zero', () => {
      component.quantityForm.get('quantity').markAsTouched();
      component.allowZeroQuantity = false;
      component.quantity.setValue(12345);
      fixture.detectChanges();

      const quantityErrorDiv = fixture.debugElement.query(By.css('#quantityValidationError'));

      expect(quantityErrorDiv).toBeNull();
    });

    it('should NOT show validation message for zero quantity when zero is allowed', () => {
      component.quantityForm.get('quantity').markAsTouched();
      component.allowZeroQuantity = true;
      component.quantity.setValue(0);
      fixture.detectChanges();

      const quantityErrorDiv = fixture.debugElement.query(By.css('#quantityValidationError'));

      expect(quantityErrorDiv).toBeNull();
    });
  });
});
