import { Directive, Input, SimpleChanges } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormBuilder, FormControl } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { LengthCountAssemblyComponent } from './length-count-assembly.component';
@Directive({ selector: '[readOnly]' })
class ReadOlnyStubDirective {
  @Input() readOnly;
}

@Directive({ selector: '[formGroup]' })
class FormGroupStubDirective {
  @Input() formGroup;
}

describe('LengthCountAssemblyComponent', () => {
  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DevextremeTestDoublesModule],
      declarations: [
        LengthCountAssemblyComponent,
        ReadOlnyStubDirective,
        FormGroupStubDirective,
      ],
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

  [
    { countValue: 0, lengthValue: 12, lengthNumericRepresentation: 12, countNumericRepresentation: null },
    { countValue: 12, lengthValue: 0, lengthNumericRepresentation: null, countNumericRepresentation: 12 },
  ].forEach((testData) => {
    it('should display blank length or count when input value is 0', () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      component.countValue = testData.countValue;
      component.lengthValue = testData.lengthValue;
      fixture.detectChanges();

      expect(component.lengthNumericRepresentation).toEqual(testData.lengthNumericRepresentation);
      expect(component.countNumericRepresentation).toEqual(testData.countNumericRepresentation);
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
      const countEditedSpy = spyOn(component.countEdited, 'emit');

      component.onCountValueChanged(valueChangedArgs);
      expect(countEditedSpy).toHaveBeenCalledWith(123);
    });

    it('should reset the count field and set the countNumericRepresentation as undefined when assembly type is count based only', () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      component.countNumericRepresentation = 2;
      component.lengthNumericRepresentation = 2;
      component.assemblyType = AssemblyType.Count;
      fixture.detectChanges();

      const spyCountField = spyOn(component.lengthCountForm.get('count'), 'reset');
      const spyLengthField = spyOn(component.lengthCountForm.get('length'), 'reset');
      component.resetForm();

      expect(spyCountField).toHaveBeenCalled();
      expect(spyLengthField).not.toHaveBeenCalled();
      expect(component.countNumericRepresentation).toBeUndefined();
      expect(component.lengthNumericRepresentation).toEqual(2);
    })

    it('should reset the length field and set the lengthNumericRepresentation as undefined when assembly type is length based only', () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      component.countNumericRepresentation = 2;
      component.lengthNumericRepresentation = 2;
      component.assemblyType = AssemblyType.Length;
      fixture.detectChanges();

      const spyCountField = spyOn(component.lengthCountForm.get('count'), 'reset');
      const spyLengthField = spyOn(component.lengthCountForm.get('length'), 'reset');
      component.resetForm();

      expect(spyCountField).not.toHaveBeenCalled();
      expect(spyLengthField).toHaveBeenCalled();
      expect(component.lengthNumericRepresentation).toBeUndefined();
      expect(component.countNumericRepresentation).toEqual(2);
    })

    it('should reset both the length and count fields and set the lengthNumericRepresentation and countNumericRepresentation as undefined when assembly type is length and count based', () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      component.countNumericRepresentation = 2;
      component.lengthNumericRepresentation = 2;
      component.assemblyType = AssemblyType.LengthAndCount;
      fixture.detectChanges();

      const spyCountField = spyOn(component.lengthCountForm.get('count'), 'reset');
      const spyLengthField = spyOn(component.lengthCountForm.get('length'), 'reset');
      component.resetForm();

      expect(spyCountField).toHaveBeenCalled();
      expect(spyLengthField).toHaveBeenCalled();
      expect(component.countNumericRepresentation).toBeUndefined();
      expect(component.lengthNumericRepresentation).toBeUndefined();
    })

    it('should emit the count value when changes were as a result of handling internal state i.e form reset, input value changed', () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const valueChangedArgs = {
        value: 0,
        event: null,
      };
      const countEditedSpy = spyOn(component.countEdited, 'emit');

      component.onCountValueChanged(valueChangedArgs);
      expect(countEditedSpy).toHaveBeenCalledWith(0);
    });

    it('should blank the count field by default when the value is 0', () => {
       const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
       const component = fixture.componentInstance;
       fixture.detectChanges();
       const valueChangedArgs = { value: 0 };
       component.count.setValue = jasmine.createSpy('setValue');
       component.onCountValueChanged(valueChangedArgs);

       expect(component.count.setValue).toHaveBeenCalledWith(undefined);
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
      const lengthEditedSpy = spyOn(component.lengthEdited, 'emit');
      component.onLengthValueChanged(valueChangedArgs);
      expect(lengthEditedSpy).toHaveBeenCalledWith(123);
    });

    it('should emit the length value when changes were as a result of handling internal state i.e form reset, input value changed', () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const valueChangedArgs = {
        value: 0,
        event: null,
      };
      const lengthEditedSpy = spyOn(component.lengthEdited, 'emit');
      component.onLengthValueChanged(valueChangedArgs);
      expect(lengthEditedSpy).toHaveBeenCalledWith(0);
    });

    it('should blank the length field by default when the value is 0', () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const valueChangedArgs = { value: 0 };
      component.length.setValue = jasmine.createSpy('setValue');
      component.onLengthValueChanged(valueChangedArgs);

      expect(component.length.setValue).toHaveBeenCalledWith(undefined);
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

  it('should reset the form and emit when onClearButtonClicked() is called', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const spyClearEvent = spyOn(component.quantitiesCleared, 'emit');
    const spyResetEvent = spyOn(component, 'resetForm').and.callThrough();
    component.onClearButtonClicked();

    expect(spyResetEvent).toHaveBeenCalled();
    expect(spyClearEvent).toHaveBeenCalled();
  })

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

    it(`should enable the count input and disable length input if assemblyType is Count`, () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.assemblyType).toBeUndefined();

      const inputAssemblyType = AssemblyType.Count;
      const newChanges: SimpleChanges = {
        assemblyType: {
          currentValue: inputAssemblyType,
          firstChange: null,
          previousValue: undefined,
          isFirstChange: () => false,
        },
      };
      const lengthEditedSpy = spyOn(component.lengthEdited, 'emit');

      component.ngOnChanges(newChanges);

      expect(component.lengthCountForm.controls['count'].enabled).toEqual(true);
      expect(component.lengthCountForm.controls['length'].disabled).toEqual(true);
      expect(lengthEditedSpy).toHaveBeenCalledWith(undefined);
    });

    it(`should disable the count input and enable length input if assemblyType is Length`, () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.assemblyType).toBeUndefined();

      const inputAssemblyType = AssemblyType.Length;
      const newChanges: SimpleChanges = {
        assemblyType: {
          currentValue: inputAssemblyType,
          firstChange: null,
          previousValue: undefined,
          isFirstChange: () => false,
        },
      };
      const countEditedSpy = spyOn(component.countEdited, 'emit');

      component.ngOnChanges(newChanges);

      expect(component.lengthCountForm.controls.count.disabled).toEqual(true);
      expect(component.lengthCountForm.controls.length.enabled).toEqual(true);
      expect(countEditedSpy).toHaveBeenCalledWith(undefined);
    });

    it(`should enable both count and length inputs if assemblyType is LengthAndCount`, () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.assemblyType).toBeUndefined();

      const inputAssemblyType = AssemblyType.LengthAndCount;
      const newChanges: SimpleChanges = {
        assemblyType: {
          currentValue: inputAssemblyType,
          firstChange: null,
          previousValue: undefined,
          isFirstChange: () => false,
        },
      };

      component.ngOnChanges(newChanges);

      expect(component.lengthCountForm.controls.count.enabled).toEqual(true);
      expect(component.lengthCountForm.controls.length.enabled).toEqual(true);
    });
  });

  it('should set lengthNumericRepresentation upon setting value', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.lengthNumericRepresentation = 0;

    component.lengthValue = 1;

    expect(component.lengthNumericRepresentation).toBe(1.0);
  });

  it('should not set lengthNumericRepresentation when value is undefined', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const spySetValue = spyOn(component.length, 'setValue');
    component.lengthNumericRepresentation = 0;

    component.lengthValue = undefined;

    expect(spySetValue).not.toHaveBeenCalled();
  });

  it('should not set countNumericRepresentation when value is undefined', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.lengthNumericRepresentation = 0;
    const spySetValue = spyOn(component.length, 'setValue');

    component.countNumericRepresentation = undefined;

    expect(spySetValue).not.toHaveBeenCalled();
  });

  it('should set countNumericRepresentation upon setting value', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.countNumericRepresentation = 0;

    component.countValue = 1;

    expect(component.countNumericRepresentation).toBe(1.0);
  });

  it('should set undefined for length if lengthCountForm is falsy', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.lengthCountForm = null;

    expect(component.length).toBeUndefined();
  });

  it('should set undefined for count if lengthCountForm is falsy', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.lengthCountForm = null;

    expect(component.count).toBeUndefined();
  });

  it('should set countNumericRepresentation upon setting value even if count is falsy', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.countNumericRepresentation = 0;

    component.lengthCountForm = new FormBuilder().group({});
    component.countValue = 1;

    expect(component.count).toBeFalsy();
    expect(component.countNumericRepresentation).toBe(1);
  });

  it('should set the mepclearbutton directive', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    fixture.detectChanges();

    const lengthInput = fixture.debugElement.nativeElement.querySelector('#lengthInput');
    const countInput = fixture.debugElement.nativeElement.querySelector('#countInput');
    fixture.detectChanges();

    expect(countInput.attributes.getNamedItem("mepclearbutton")).toBeTruthy();
    expect(lengthInput.attributes.getNamedItem("mepclearbutton")).toBeTruthy();
  });

  it('should set lengthNumericRepresentation upon setting value even if length is falsy', () => {
    const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.lengthNumericRepresentation = 0;

    component.lengthCountForm = new FormBuilder().group({});
    component.lengthValue = 1;

    expect(component.length).toBeFalsy();
    expect(component.lengthNumericRepresentation).toBe(1);
  });

  [
    { forceReadonly: true, expectedResult: 'true'},
    { forceReadonly: false, expectedResult: 'false'}
  ].forEach((testCase) => {
    it(`should set readOnly on ${testCase.expectedResult} for length and count inputs when forceReadonly is ${testCase.forceReadonly} `, () => {
      const fixture = TestBed.createComponent(LengthCountAssemblyComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.assemblyType).toBeUndefined();

      component.forceReadonly = testCase.forceReadonly;
      fixture.detectChanges();

      const countInput = fixture.debugElement.query(By.css('#countInput')).nativeElement;
      const lengthInput = fixture.debugElement.query(By.css('#lengthInput')).nativeElement;

      expect(lengthInput.getAttribute('ng-reflect-read-only')).toEqual(testCase.expectedResult);
      expect(countInput.getAttribute('ng-reflect-read-only')).toEqual(testCase.expectedResult);
    });
  });
});
