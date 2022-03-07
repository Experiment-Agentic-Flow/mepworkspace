import { SimpleChanges } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormControl } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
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
    component.ngOnInit();

    component.length.setValue(-99999999999999999999999);
    component.lengthCountForm.get('length').markAsTouched();
    fixture.detectChanges();

    var test = fixture.debugElement.query((de) => {
      return de.nativeElement.id === 'lengthValidationError';
    });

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
    component.isWithLengthItems = true;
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
    component.isWithCountItems = true;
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

  it('should return equalsZero error when control value is zero', () => {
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
        fixture = TestBed.createComponent(LengthCountAssemblyComponent);
        component = fixture.componentInstance;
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

        expect(component.isWithCountItems ).toEqual(testData.expected);
      });
    });

    [
      { expected: false, assemblyType: AssemblyType.Count },
      { expected: true,  assemblyType: AssemblyType.Length },
      { expected: true,  assemblyType: AssemblyType.LengthAndCount },
    ].forEach((testData) => {
      it(`should set the length input ${testData.expected ? 'enable' : 'disable'} if assemblyType is ${testData.assemblyType.toString()}`, () => {
        fixture = TestBed.createComponent(LengthCountAssemblyComponent);
        component = fixture.componentInstance;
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
        fixture = TestBed.createComponent(LengthCountAssemblyComponent);
        component = fixture.componentInstance;
        component.assemblyType = undefined;
        fixture.detectChanges();
        component.ngOnChanges(testCase);

        expect(component.isWithCountItems).toBeFalsy();
        expect(component.isWithLengthItems).toBeFalsy();
      });
    });
  });
});
