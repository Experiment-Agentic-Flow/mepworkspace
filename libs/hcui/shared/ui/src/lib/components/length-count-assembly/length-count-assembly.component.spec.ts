import { SimpleChanges } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormBuilder, FormControl } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { LengthCountAssemblyComponent } from './length-count-assembly.component';

describe('LengthCountAssemblyComponent', () => {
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

  it('should create', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('length field should have errors when the value is greater than 999999999999999', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;

    component.isWithLengthItems = true;
    component.ngOnInit();
    component.length.setValue(99999999999999999999999);

    expect(component.length.errors).not.toBeNull();
  });

  it('length field should have errors when the value is less than -999999999999999', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;

    component.isWithLengthItems = true;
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

    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;
    component.isWithLengthItems = true;
    fixture.detectChanges();
    component.length.setValue(-99999999999999999999999);
    component.lengthCountForm.get('length').markAsTouched();
    component.lengthCountForm.updateValueAndValidity();
    fixture.detectChanges();

    expect(component.lengthCountForm.valid).toBeFalsy();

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
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;
    component.isWithLengthItems = true;
    fixture.detectChanges();
    component.lengthCountForm.get('length').markAsTouched();
    component.length.setValue(0);
    fixture.detectChanges();

    const lengthErrorDiv = fixture.debugElement.query(By.css('#lengthValidationError')).nativeElement as HTMLElement;

    expect(lengthErrorDiv.innerText).toContain('translated-lengthZeroValidationMessage');
  });

  it('count field should have errors when the value is greater than 999999999999999', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;

    component.isWithCountItems = true;
    component.ngOnInit();
    component.count.setValue(99999999999999999999999);

    expect(component.count.errors).not.toBeNull();
  });

  it('count field should have errors when the value is less than -999999999999999', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;

    component.isWithCountItems = true;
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
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;
    component.isWithCountItems = true;
    fixture.detectChanges();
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
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;
    component.isWithCountItems = true;
    fixture.detectChanges();
    component.lengthCountForm.get('count').markAsTouched();
    component.count.setValue(0);
    fixture.detectChanges();

    const countErrorDiv = fixture.debugElement.query(By.css('#countValidationError')).nativeElement as HTMLElement;

    expect(countErrorDiv.innerText).toContain('translated-countZeroValidationMessage');
  });

  it('should return undefined if the form does not have a length key', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.lengthCountForm = formBuilder.group({});

    expect(component.length).toEqual(undefined);
  });

  it('should return undefined if the form does not have a count key', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.lengthCountForm = formBuilder.group({});

    expect(component.count).toEqual(undefined);
  });

  describe('emitValue', () => {
    it('should emit count edited and length edited events with user input value when the form is valid and values are not null', () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      component.isWithCountItems = true;
      component.isWithLengthItems = true;
      fixture.detectChanges();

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
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      component.isWithLengthItems = true;
      fixture.detectChanges();

      const countEditedSpy = spyOn(component.countEdited, 'emit');
      const lengthEditedSpy = spyOn(component.lengthEdited, 'emit');
  
      component.lengthNumericRepresentation = 12;
      component.length.setValue(12);
      component.emitValue();
  
      expect(countEditedSpy).not.toHaveBeenCalled();
      expect(lengthEditedSpy).toHaveBeenCalledWith(12);
    });
  
    it('should emit count edited event with user input value when the form is valid, the length field is disabled and count value is not null', () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      component.isWithCountItems = true;
      fixture.detectChanges();

      const countEditedSpy = spyOn(component.countEdited, 'emit');
      const lengthEditedSpy = spyOn(component.lengthEdited, 'emit');
  
      component.countNumericRepresentation = 12;
      component.count.setValue(12);
      component.emitValue();
  
      expect(lengthEditedSpy).not.toHaveBeenCalled();
      expect(countEditedSpy).toHaveBeenCalledWith(12);
    });
  
    it('should emit count edited and length edited events with 0 when form is invalid', () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      component.isWithCountItems = true;
      component.isWithLengthItems = true;
      fixture.detectChanges();

      const countEditedSpy = spyOn(component.countEdited, 'emit');
      const lengthEditedSpy = spyOn(component.lengthEdited, 'emit');
  
      component.countNumericRepresentation = 99999999999999999999999.99;
      component.lengthNumericRepresentation = 99999999999999999999999.99;
      component.count.setValue(99999999999999999999999.99);
      component.length.setValue(99999999999999999999999.99);
      component.lengthCountForm.updateValueAndValidity();
      component.emitValue();
  
      expect(lengthEditedSpy).toHaveBeenCalledWith(0);
      expect(countEditedSpy).toHaveBeenCalledWith(0);
    });
  });

  describe('onCountValueChanged', () => {
    it('should blank the count field when the value is cleared', () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      
      const valueChangedArgs = { value: null, previousValue: 123 };
      component.count.setValue = jasmine.createSpy('setValue');
      component.onCountValueChanged(valueChangedArgs);
  
      expect(component.count.setValue).toHaveBeenCalledWith(undefined);
    });
  
    it('should change countNumericRepresentation when count input value is changed', () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const valueChangedArgs = { value: 123 };
  
      component.onCountValueChanged(valueChangedArgs);
  
      expect(component.countNumericRepresentation).toEqual(123);
    });
  
    it('should emit the count changed value when changes were by the user', () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const valueChangedArgs = {
        value: 123,
        event: {}, // Set when value change is due to user event
      };
      const emitValueSpy = spyOn(component, 'emitValue');
  
      component.onCountValueChanged(valueChangedArgs);
      expect(emitValueSpy).toHaveBeenCalled();
    });
  
    it('should NOT emit the count value when changes were as a result of handling internal state i.e form reset, input value changed', () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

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
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const valueChangedArgs = { value: null, previousValue: 123 };
      component.length.setValue = jasmine.createSpy('setValue');
      component.onLengthValueChanged(valueChangedArgs);
  
      expect(component.length.setValue).toHaveBeenCalledWith(undefined);
    });
  
    it('should change lengthNumericRepresentation when length input value is changed', () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const valueChangedArgs = { value: 123 };
  
      component.onLengthValueChanged(valueChangedArgs);
  
      expect(component.lengthNumericRepresentation).toEqual(123);
    });
  
    it('should emit the length changed value when changes were by the user', () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const valueChangedArgs = {
        value: 123,
        event: {}, // Set when value change is due to user event
      };
      const emitValueSpy = spyOn(component, 'emitValue');
  
      component.onLengthValueChanged(valueChangedArgs);
      expect(emitValueSpy).toHaveBeenCalled();
    });
  
    it('should NOT emit the length value when changes were as a result of handling internal state i.e form reset, input value changed', () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const valueChangedArgs = {
        value: 0,
        event: null,
      };
      const emitValueSpy = spyOn(component, 'emitValue');
  
      component.onLengthValueChanged(valueChangedArgs);
      expect(emitValueSpy).not.toHaveBeenCalled();
    });
  });
  
  it('should return equalsZero error when control value is zero', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const control = new FormControl(0);
    const result = component.notEqualsZeroValidation(control);

    expect(result).toEqual({ equalsZero: true });
  });

  describe('ngOnChanges', () => {
    [
      { expected: false, assemblyType: AssemblyType.Length },
      { expected: true,  assemblyType: AssemblyType.Count },
      { expected: true,  assemblyType: AssemblyType.LengthAndCount },
    ].forEach((testData) => {
      it(`should set the count input ${testData.expected ? 'enable' : 'disable'} if assemblyType is ${testData.assemblyType.toString()}`, () => {
        const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.assemblyType).toBeUndefined();

        const inputAssemblyType = testData.assemblyType;
        const newChanges: SimpleChanges = {
          assemblyType: {
            currentValue: inputAssemblyType,
            firstChange: null,
            previousValue: undefined,
            isFirstChange: () => false,
          },
        };

        component.ngOnChanges(newChanges);

        expect(component.isWithCountItems).toEqual(testData.expected);
      });
    });

    [
      { expected: false, assemblyType: AssemblyType.Count },
      { expected: true,  assemblyType: AssemblyType.Length },
      { expected: true,  assemblyType: AssemblyType.LengthAndCount },
    ].forEach((testData) => {
      it(`should set the length input ${testData.expected ? 'enable' : 'disable'} if assemblyType is ${testData.assemblyType.toString()}`, () => {
        const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.assemblyType).toBeUndefined();

        const inputAssemblyType = testData.assemblyType;
        const newChanges: SimpleChanges = {
          assemblyType: {
            currentValue: inputAssemblyType,
            firstChange: null,
            previousValue: undefined,
            isFirstChange: () => false,
          },
        };

        component.ngOnChanges(newChanges);

        expect(component.isWithLengthItems ).toEqual(testData.expected);
      });
    });

    [undefined, { assemblyType: undefined }].forEach((testCase) => {
      it(`should disable count and length input when the "changes" are undefined`, () => {
        const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
        const component = fixture.componentInstance;
        component.assemblyType = undefined;
        fixture.detectChanges();
        component.ngOnChanges(testCase);

        expect(component.isWithCountItems).toBeFalsy();
        expect(component.isWithLengthItems).toBeFalsy();
      });
    });
  });
});
