import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { LengthCountAssemblyComponent } from './length-count-assembly.component';

describe('LengthCountAssemblyComponent', () => {
  let component: LengthCountAssemblyComponent;
  let fixture: ComponentFixture<LengthCountAssemblyComponent>;

  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DevextremeTestDoublesModule],
      declarations: [LengthCountAssemblyComponent],
      providers: [
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('length field should have errors when the value is greater than 999999999999999', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;

    component.ngOnInit();
    component.length.setValue(99999999999999999999999);

    expect(component.length.errors).not.toBeNull();
  });

  it('length field should have errors when the value is less than -999999999999999', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;

    component.ngOnInit();
    component.length.setValue(-99999999999999999999999);

    expect(component.length.errors).not.toBeNull();
  });

  it('should show a translated range validation error message when length entered is not in range', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jasmine
      .createSpy('translate')
      .and.returnValue('')
      .withArgs('sharedUi.lengthCountAssembly.lengthValidationRangeMessage', undefined, 'en')
      .and.returnValue('translated-lengthValidationRangeMessage');
    component.lengthCountForm.get('length').markAsTouched();
    component.length.setValue(-99999999999999999999999);
    fixture.detectChanges();

    const lengthErrorDiv = fixture.debugElement.query(By.css('#lengthValidationError')).nativeElement as HTMLElement;

    expect(lengthErrorDiv.innerText).toContain('translated-lengthValidationRangeMessage');
  });

  it('should show a translated zero validation error message when length entered is zero', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jasmine
      .createSpy('translate')
      .and.returnValue('')
      .withArgs('sharedUi.lengthCountAssembly.lengthZeroValidationMessage', undefined, 'en')
      .and.returnValue('translated-lengthZeroValidationMessage');
    component.lengthCountForm.get('length').markAsTouched();
    component.length.setValue(0);
    fixture.detectChanges();

    const lengthErrorDiv = fixture.debugElement.query(By.css('#lengthValidationError')).nativeElement as HTMLElement;

    expect(lengthErrorDiv.innerText).toContain('translated-lengthZeroValidationMessage');
  });

  it('count field should have errors when the value is greater than 999999999999999', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;

    component.ngOnInit();
    component.count.setValue(99999999999999999999999);

    expect(component.count.errors).not.toBeNull();
  });

  it('count field should have errors when the value is less than -999999999999999', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;

    component.ngOnInit();
    component.count.setValue(-99999999999999999999999);

    expect(component.count.errors).not.toBeNull();
  });

  it('should show a translated range validation error message when count entered is not in range', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jasmine
      .createSpy('translate')
      .and.returnValue('')
      .withArgs('sharedUi.lengthCountAssembly.countValidationRangeMessage', undefined, 'en')
      .and.returnValue('translated-countValidationRangeMessage');
    component.lengthCountForm.get('count').markAsTouched();
    component.count.setValue(-99999999999999999999999);
    fixture.detectChanges();

    const countErrorDiv = fixture.debugElement.query(By.css('#countValidationError')).nativeElement as HTMLElement;

    expect(countErrorDiv.innerText).toContain('translated-countValidationRangeMessage');
  });

  it('should show a translated zero validation error message when count entered is zero', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jasmine
      .createSpy('translate')
      .and.returnValue('')
      .withArgs('sharedUi.lengthCountAssembly.countZeroValidationMessage', undefined, 'en')
      .and.returnValue('translated-countZeroValidationMessage');
    component.lengthCountForm.get('count').markAsTouched();
    component.count.setValue(0);
    fixture.detectChanges();

    const countErrorDiv = fixture.debugElement.query(By.css('#countValidationError')).nativeElement as HTMLElement;

    expect(countErrorDiv.innerText).toContain('translated-countZeroValidationMessage');
  });

  it('should return undefined if the form does not have a length key', () => {
    component.lengthCountForm = formBuilder.group({});

    expect(component.length).toEqual(undefined);
  });

  it('should return undefined if the form does not have a count key', () => {
    component.lengthCountForm = formBuilder.group({});

    expect(component.count).toEqual(undefined);
  });

  describe('emitValue', () => {
    it('should emit count edited and length edited events with user input value when the form is valid and values are not null', () => {
      const countEditedSpy = spyOn(component.countEdited, 'emit');
      const lengthEditedSpy = spyOn(component.lengthEdited, 'emit');
  
      component.countNumericRepresentation = 123;
      component.lengthNumericRepresentation = 12;
      component.count.setValue(123);
      component.length.setValue(12);
      component.emitValue();
  
      expect(countEditedSpy).toHaveBeenCalledWith(123);
      expect(lengthEditedSpy).toHaveBeenCalledWith(12);
    });
  
    it('should emit length edited event with user input value when the form is valid, the count field is disabled and length value is not null', () => {
      const countEditedSpy = spyOn(component.countEdited, 'emit');
      const lengthEditedSpy = spyOn(component.lengthEdited, 'emit');
  
      component.lengthCountForm.controls['count'].disable();
      component.lengthNumericRepresentation = 12;
      component.length.setValue(12);
      component.emitValue();
  
      expect(countEditedSpy).not.toHaveBeenCalled();
      expect(lengthEditedSpy).toHaveBeenCalledWith(12);
    });
  
    it('should emit count edited event with user input value when the form is valid, the length field is disabled and count value is not null', () => {
      const countEditedSpy = spyOn(component.countEdited, 'emit');
      const lengthEditedSpy = spyOn(component.lengthEdited, 'emit');
  
      component.lengthCountForm.controls['length'].disable();
      component.countNumericRepresentation = 12;
      component.count.setValue(12);
      component.emitValue();
  
      expect(lengthEditedSpy).not.toHaveBeenCalled();
      expect(countEditedSpy).toHaveBeenCalledWith(12);
    });
  
    it('should emit count edited and length edited events with 0 when the form is valid, and count and length values are null', () => {
      const countEditedSpy = spyOn(component.countEdited, 'emit');
      const lengthEditedSpy = spyOn(component.lengthEdited, 'emit');
  
      component.emitValue();
  
      expect(lengthEditedSpy).toHaveBeenCalledWith(0);
      expect(countEditedSpy).toHaveBeenCalledWith(0);
    });
  
    it('should not emit count edited and length edited events when form is invalid', () => {
      const countEditedSpy = spyOn(component.countEdited, 'emit');
      const lengthEditedSpy = spyOn(component.lengthEdited, 'emit');
  
      component.countNumericRepresentation = -9999999999999;
      component.count.setValue(-9999999999999);
      component.emitValue();
  
      expect(lengthEditedSpy).not.toHaveBeenCalled();
      expect(countEditedSpy).not.toHaveBeenCalled();
    });
  });

  describe('onCountValueChanged', () => {
    it('should blank the count field when the value is cleared', () => {
      const valueChangedArgs = { value: null, previousValue: 123 };
      component.count.setValue = jasmine.createSpy('setValue');
      component.onCountValueChanged(valueChangedArgs);
  
      expect(component.count.setValue).toHaveBeenCalledWith(undefined);
    });
  
    it('should change countNumericRepresentation when count input value is changed', () => {
      const valueChangedArgs = { value: 123 };
  
      component.onCountValueChanged(valueChangedArgs);
  
      expect(component.countNumericRepresentation).toEqual(123);
    });
  
    it('should emit the count changed value when changes were by the user', () => {
      const valueChangedArgs = {
        value: 123,
        event: {}, // Set when value change is due to user event
      };
      const emitValueSpy = spyOn(component, 'emitValue');
  
      component.onCountValueChanged(valueChangedArgs);
      expect(emitValueSpy).toHaveBeenCalled();
    });
  
    it('should NOT emit the count value when changes were as a result of handling internal state i.e form reset, input value changed', () => {
      const valueChangedArgs = {
        value: 0,
        event: null,
      };
      const emitValueSpy = spyOn(component, 'emitValue');
  
      component.onCountValueChanged(valueChangedArgs);
      expect(emitValueSpy).not.toHaveBeenCalled();
    });
  });

  describe('onLengthValueChanged', () => {
    it('should blank the length field when the value is cleared', () => {
      const valueChangedArgs = { value: null, previousValue: 123 };
      component.length.setValue = jasmine.createSpy('setValue');
      component.onLengthValueChanged(valueChangedArgs);
  
      expect(component.length.setValue).toHaveBeenCalledWith(undefined);
    });
  
    it('should change lengthNumericRepresentation when length input value is changed', () => {
      const valueChangedArgs = { value: 123 };
  
      component.onLengthValueChanged(valueChangedArgs);
  
      expect(component.lengthNumericRepresentation).toEqual(123);
    });
  
    it('should emit the length changed value when changes were by the user', () => {
      const valueChangedArgs = {
        value: 123,
        event: {}, // Set when value change is due to user event
      };
      const emitValueSpy = spyOn(component, 'emitValue');
  
      component.onLengthValueChanged(valueChangedArgs);
      expect(emitValueSpy).toHaveBeenCalled();
    });
  
    it('should NOT emit the length value when changes were as a result of handling internal state i.e form reset, input value changed', () => {
      const valueChangedArgs = {
        value: 0,
        event: null,
      };
      const emitValueSpy = spyOn(component, 'emitValue');
  
      component.onLengthValueChanged(valueChangedArgs);
      expect(emitValueSpy).not.toHaveBeenCalled();
    });
  });

  it('should call clearCountInput() to reset takeoff and remove annotations', () => {
    const clearCountInputSpy = spyOn(component, 'clearCountInput');
    component.onCountClearButtonClicked();
    expect(clearCountInputSpy).toHaveBeenCalled();
  });

  it('should call clearLengthInput() to reset takeoff and remove annotations', () => {
    const clearLengthInputSpy = spyOn(component, 'clearLengthInput');
    component.onLengthClearButtonClicked();
    expect(clearLengthInputSpy).toHaveBeenCalled();
  });
  
  describe('clearCountInput', () => {
    it('should clear the form count input when clearCountInput is called', () => {
      component.clearCountInput();
  
      expect(component.count.value).toEqual(null);
    });
  
    it('should emit count edited event with value 0 when clearCountInput is called', () => {
      const countEditedSpy = spyOn(component.countEdited, 'emit');
  
      component.clearCountInput();
  
      expect(countEditedSpy).toHaveBeenCalledWith(0);
    });
  
    it('should set countNumericRepresentation to undefined when clearCountInput is called', () => {
      component.clearCountInput();
  
      expect(component.countNumericRepresentation).toEqual(undefined);
    });
  
    it('should emit a count cleared event when clearCountInput is called', () => {
      component.count.setValue(15);
      const countClearedSpy = spyOn(component.countCleared, 'emit');
  
      component.clearCountInput();
  
      expect(countClearedSpy).toHaveBeenCalled();
    });
  
    it('should not emit a count cleared event when clearCountInput is called with emitClearEvent = false', () => {
      component.count.setValue(undefined);
      const countClearedSpy = spyOn(component.countCleared, 'emit');
  
      component.clearCountInput(false);
  
      expect(countClearedSpy).not.toHaveBeenCalled();
    });
  });

  describe('clearLengthInput', () => {
    it('should clear the form length input when clearLengthInput is called', () => {
      component.clearLengthInput();
  
      expect(component.length.value).toEqual(null);
    });
  
    it('should emit length edited event with value 0 when clearLengthInput is called', () => {
      const lengthEditedSpy = spyOn(component.lengthEdited, 'emit');
  
      component.clearLengthInput();
  
      expect(lengthEditedSpy).toHaveBeenCalledWith(0);
    });
  
    it('should set lengthNumericRepresentation to undefined when clearLengthInput is called', () => {
      component.clearLengthInput();
  
      expect(component.lengthNumericRepresentation).toEqual(undefined);
    });
  
    it('should emit a length cleared event when clearLengthInput is called', () => {
      component.length.setValue(15);
      const lengthClearedSpy = spyOn(component.lengthCleared, 'emit');
  
      component.clearLengthInput();
  
      expect(lengthClearedSpy).toHaveBeenCalled();
    });
  
    it('should not emit a length cleared event when clearLengthInput is called with emitClearEvent = false', () => {
      component.length.setValue(undefined);
      const lengthClearedSpy = spyOn(component.lengthCleared, 'emit');
  
      component.clearLengthInput(false);
  
      expect(lengthClearedSpy).not.toHaveBeenCalled();
    });
  });
});
