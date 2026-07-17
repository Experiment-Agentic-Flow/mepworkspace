/* tslint:disable:no-unused-variable */
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';

import { AssemblyDetailsComponent, IAssemblyDetailsChange } from './assembly-details.component';
import { of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { By } from '@angular/platform-browser';

describe('AssemblyDetailsComponent', () => {
  let component: AssemblyDetailsComponent;
  let fixture: ComponentFixture<AssemblyDetailsComponent>;

  beforeEach(waitForAsync(() => {
    const formBuilder: FormBuilder = new FormBuilder();

    const translocoServiceStub: TranslocoService = <any>{
      selectTranslate(key) {
        return of(key);
      },
      translate(key) {
        return 'en' + key;
      },
      config: {
        availableLangs: ['en-en'],
        defaultLang: 'en-en',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
        provideZoneChangeDetection(),
      ],
      imports: [AssemblyDetailsComponent, ReactiveFormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
    TestBed.overrideComponent(AssemblyDetailsComponent, {
      set: {
        imports: [TranslocoTestingModule],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AssemblyDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onValidateAssembly', () => {
    it('should emit a validateAssembly event if details in the assembly grid have changed', () => {
      const spy = jest.spyOn(component.validateAssembly, 'emit');

      component.onValidateAssembly(true);

      expect(spy).toHaveBeenCalledWith(true);
    });
  });

  describe('onChangeAssemblyDetails', () => {
    it('should emit changeAssemblyDetails', () => {
      const spy = jest.spyOn(component.changeAssemblyDetails, 'emit');

      component.onChangeAssemblyName('test');

      expect(spy).toHaveBeenCalledWith({ assemblyName: 'test' } as IAssemblyDetailsChange);
    });
  });

  describe('onChangeKey', () => {
    it('should emit changeAssemblyDetails with the key value', () => {
      const spy = jest.spyOn(component.changeAssemblyDetails, 'emit');

      component.onChangeKey('test-key');

      expect(spy).toHaveBeenCalledWith({ key: 'test-key' } as IAssemblyDetailsChange);
    });
  });

  describe('ngOnChanges', () => {
    it('should set the take off input values if the assembly is a designation and the takeoff Type has changed', () => {
      const spy = jest.spyOn(component, 'setTakeoffTypeInputs');
      component.assemblyCategory = AssemblyCategory.Designation;

      component.ngOnChanges({ takeoffType: { currentValue: AssemblyType.Count, previousValue: AssemblyType.Length } });

      expect(spy).toHaveBeenCalledWith(AssemblyType.Count);
    });

    it('should set the take off input values if the assembly is a designation and the has items has changed', () => {
      const spy = jest.spyOn(component, 'setTakeoffTypeInputs');
      component.assemblyCategory = AssemblyCategory.Designation;
      component.hasItems = true;

      component.ngOnChanges({
        hasItems: { currentValue: false, previousValue: true },
        takeoffType: { currentValue: AssemblyType.Count, previousValue: AssemblyType.Count },
      });

      expect(spy).toHaveBeenCalledWith(AssemblyType.Count);
    });

    it('should not set the take off input values if the assembly is not a designation', () => {
      const spy = jest.spyOn(component, 'setTakeoffTypeInputs');
      component.assemblyCategory = 'assembly';

      component.ngOnChanges({ takeoffType: { currentValue: AssemblyType.Count } });

      expect(spy).not.toHaveBeenCalled();
    });

    it('should not set the take off input values if the assembly is a designation and the takeoff Type has not changed', () => {
      const spy = jest.spyOn(component, 'setTakeoffTypeInputs');
      component.assemblyCategory = AssemblyCategory.Designation;

      component.ngOnChanges({ takeoffType: { currentValue: AssemblyType.Count, previousValue: AssemblyType.Count } });

      expect(spy).not.toHaveBeenCalled();
    });

    it('should not set the take off input values if the assembly is a designation and there are no changes', () => {
      const spy = jest.spyOn(component, 'setTakeoffTypeInputs');
      component.assemblyCategory = AssemblyCategory.Designation;

      component.ngOnChanges({
        hasItems: { currentValue: true, previousValue: true },
        takeoffType: { currentValue: AssemblyType.Count, previousValue: AssemblyType.Count },
      });

      expect(spy).not.toHaveBeenCalled();
    });

    it('should update the form validity if the takeOffTypeValidationError has changed', () => {
      const spy = jest.spyOn(component.assemblyDetailsForm, 'updateValueAndValidity');
      component.assemblyCategory = AssemblyCategory.Designation;

      component.ngOnChanges({ takeOffTypeValidationError: { currentValue: true, previousValue: false } });

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('assemblyDetailsForm', () => {
    it('should set the assemblyName control value to the provided assembly name', () => {
      component.assemblyName = 'Test Assembly';

      component.ngOnInit();

      expect(component.assemblyDetailsForm.controls['assemblyName'].value).toEqual('Test Assembly');
      expect(component.assemblyDetailsForm.controls['takeoffTypeCount']).toBeUndefined();
      expect(component.assemblyDetailsForm.controls['takeoffTypeLength']).toBeUndefined();
    });

    it('should set the key control when the assembly is a Designation', () => {
      component.assemblyName = 'Test Assembly';
      component.key = 'designation-key';
      component.assemblyCategory = AssemblyCategory.Designation;

      component.ngOnInit();

      expect(component.assemblyDetailsForm.controls['key'].value).toEqual('designation-key');
    });

    it('should not include a key control when the assembly is not a Designation', () => {
      component.assemblyName = 'Test Assembly';
      component.key = 'some-key';

      component.ngOnInit();

      expect(component.assemblyDetailsForm.controls['key']).toBeUndefined();
    });

    it('should also set the takeoffTypeCount to true and takeoffTypeLength to false when the assembly is a Designation and has no assembly type', () => {
      component.assemblyName = 'Test Assembly';
      component.assemblyCategory = AssemblyCategory.Designation;

      component.ngOnInit();

      expect(component.assemblyDetailsForm.controls['assemblyName'].value).toEqual('Test Assembly');
      expect(component.assemblyDetailsForm.controls['takeoffTypeCount'].value).toEqual(true);
      expect(component.assemblyDetailsForm.controls['takeoffTypeLength'].value).toEqual(false);
    });

    it('should also set the takeoffTypeCount to true and takeoffTypeLength to false when the assembly is a Designation and the takeoff type is count', () => {
      component.assemblyName = 'Test Assembly';
      component.assemblyCategory = AssemblyCategory.Designation;
      component.takeoffType = AssemblyType.Count;

      component.ngOnInit();

      expect(component.assemblyDetailsForm.controls['assemblyName'].value).toEqual('Test Assembly');
      expect(component.assemblyDetailsForm.controls['takeoffTypeCount'].value).toEqual(true);
      expect(component.assemblyDetailsForm.controls['takeoffTypeLength'].value).toEqual(false);
    });

    it('should also set the takeoffTypeCount to false and takeoffTypeLength to true when the assembly is a Designation and the takeoff type is length', () => {
      component.assemblyName = 'Test Assembly';
      component.assemblyCategory = AssemblyCategory.Designation;
      component.takeoffType = AssemblyType.Length;

      component.ngOnInit();

      expect(component.assemblyDetailsForm.controls['assemblyName'].value).toEqual('Test Assembly');
      expect(component.assemblyDetailsForm.controls['takeoffTypeCount'].value).toEqual(false);
      expect(component.assemblyDetailsForm.controls['takeoffTypeLength'].value).toEqual(true);
    });

    it('should also set the takeoffTypeCount to true and takeoffTypeLength to true when the assembly is a Designation and the takeoff type is length and count', () => {
      component.assemblyName = 'Test Assembly';
      component.assemblyCategory = AssemblyCategory.Designation;
      component.takeoffType = AssemblyType.LengthAndCount;

      component.ngOnInit();

      expect(component.assemblyDetailsForm.controls['assemblyName'].value).toEqual('Test Assembly');
      expect(component.assemblyDetailsForm.controls['takeoffTypeCount'].value).toEqual(true);
      expect(component.assemblyDetailsForm.controls['takeoffTypeLength'].value).toEqual(true);
    });

    it('should show only takeoffType text when the assembly is a Designation and has items or is in use', () => {
      component.assemblyCategory = AssemblyCategory.Designation;
      component.hasItems = true;
      component.isDesignationInUse = true;

      component.ngOnInit();
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('[id="takeoffTypeText"]'))).toBeDefined();
      expect(fixture.debugElement.query(By.css('[formControlName="takeoffTypeCount"]'))).toBeNull();
      expect(fixture.debugElement.query(By.css('[formControlName="takeoffTypeLength"]'))).toBeNull();
    });
  });

  describe('takeoffTypeValidator', () => {
    it('should return null if takeoffTypeCount is true', () => {
      component.assemblyName = 'Test Assembly';
      component.assemblyCategory = AssemblyCategory.Designation;
      component.ngOnInit();

      component.assemblyDetailsForm.controls['takeoffTypeCount'].setValue(true);
      component.assemblyDetailsForm.controls['takeoffTypeLength'].setValue(false);

      const result = component.takeoffTypeValidator();

      expect(result).toBeNull();
    });

    it('should return null if takeoffTypeLength is true', () => {
      component.assemblyName = 'Test Assembly';
      component.assemblyCategory = AssemblyCategory.Designation;
      component.ngOnInit();

      component.assemblyDetailsForm.controls['takeoffTypeCount'].setValue(false);
      component.assemblyDetailsForm.controls['takeoffTypeLength'].setValue(true);

      const result = component.takeoffTypeValidator();

      expect(result).toBeNull();
    });

    it('should return null if takeoffTypeLength and takeoffCount are true', () => {
      component.assemblyName = 'Test Assembly';
      component.assemblyCategory = AssemblyCategory.Designation;
      component.ngOnInit();

      component.assemblyDetailsForm.controls['takeoffTypeCount'].setValue(true);
      component.assemblyDetailsForm.controls['takeoffTypeLength'].setValue(true);

      const result = component.takeoffTypeValidator();

      expect(result).toBeNull();
    });

    it('should return invalid if neither takeoffTypeLength and takeoffCount are true', () => {
      component.assemblyName = 'Test Assembly';
      component.assemblyCategory = AssemblyCategory.Designation;
      component.ngOnInit();

      component.assemblyDetailsForm.controls['takeoffTypeCount'].setValue(false);
      component.assemblyDetailsForm.controls['takeoffTypeLength'].setValue(false);

      const result = component.takeoffTypeValidator();

      expect(result).toEqual({ takeoffTypeInvalid: { value: true, message: 'takeoffTypeIsRequiredMessage' } });
    });

    it('should return invalid if there is a takeOffTypeValidationError', () => {
      component.takeOffTypeValidationError = 'test error';
      component.ngOnInit();
      const result = component.takeoffTypeValidator();

      expect(result).toEqual({ takeoffTypeInvalid: { value: true, message: 'test error' } });
    });
  });

  it('should emit changeAssemblyDetails when the assembly name is changed', () => {
    const spy = jest.spyOn(component.changeAssemblyDetails, 'emit');
    component.assemblyDetailsForm.controls['assemblyName'].setValue('test value');

    expect(spy).toHaveBeenCalledWith({ assemblyName: 'test value' });
  });

  it('should emit changeAssemblyDetails when the key is changed on a Designation assembly', () => {
    component.assemblyCategory = AssemblyCategory.Designation;
    component.ngOnInit();
    const spy = jest.spyOn(component.changeAssemblyDetails, 'emit');
    component.assemblyDetailsForm.controls['key'].setValue('test-key');

    expect(spy).toHaveBeenCalledWith({
      assemblyName: null,
      key: 'test-key',
      takeoffTypeCount: true,
      takeoffTypeLength: false,
    });
  });
});
