/* tslint:disable:no-unused-variable */
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';

import { AssemblyDetailsComponent } from './assembly-details.component';
import { of } from 'rxjs';
import { MockService } from 'ng-mocks'
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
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
      ],
      imports: [AssemblyDetailsComponent, ReactiveFormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
    TestBed.overrideComponent(AssemblyDetailsComponent, {
      set: {
        imports: [
          TranslocoTestingModule
        ],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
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

      expect(spy).toHaveBeenCalledWith('test');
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

    it('should also set the takeoffTypeCount to true and takeoffTypeLength to false when the assembly is a Designation and has no assembly type', () => {
      component.assemblyName = 'Test Assembly';
      component.assemblyCategory = 'designation';
      
      component.ngOnInit();

      expect(component.assemblyDetailsForm.controls['assemblyName'].value).toEqual('Test Assembly');
      expect(component.assemblyDetailsForm.controls['takeoffTypeCount'].value).toEqual(true);
      expect(component.assemblyDetailsForm.controls['takeoffTypeLength'].value).toEqual(false);
    });

    it('should also set the takeoffTypeCount to true and takeoffTypeLength to false when the assembly is a Designation and the takeoff type is count', () => {
      component.assemblyName = 'Test Assembly';
      component.assemblyCategory = 'designation';
      component.takeoffType = AssemblyType.Count;
      
      component.ngOnInit();

      expect(component.assemblyDetailsForm.controls['assemblyName'].value).toEqual('Test Assembly');
      expect(component.assemblyDetailsForm.controls['takeoffTypeCount'].value).toEqual(true);
      expect(component.assemblyDetailsForm.controls['takeoffTypeLength'].value).toEqual(false);
    });

    it('should also set the takeoffTypeCount to false and takeoffTypeLength to true when the assembly is a Designation and the takeoff type is length', () => {
      component.assemblyName = 'Test Assembly';
      component.assemblyCategory = 'designation';
      component.takeoffType = AssemblyType.Length;
      
      component.ngOnInit();

      expect(component.assemblyDetailsForm.controls['assemblyName'].value).toEqual('Test Assembly');
      expect(component.assemblyDetailsForm.controls['takeoffTypeCount'].value).toEqual(false);
      expect(component.assemblyDetailsForm.controls['takeoffTypeLength'].value).toEqual(true);
    });

    it('should also set the takeoffTypeCount to true and takeoffTypeLength to true when the assembly is a Designation and the takeoff type is length and count', () => {
      component.assemblyName = 'Test Assembly';
      component.assemblyCategory = 'designation';
      component.takeoffType = AssemblyType.LengthAndCount;
      
      component.ngOnInit();

      expect(component.assemblyDetailsForm.controls['assemblyName'].value).toEqual('Test Assembly');
      expect(component.assemblyDetailsForm.controls['takeoffTypeCount'].value).toEqual(true);
      expect(component.assemblyDetailsForm.controls['takeoffTypeLength'].value).toEqual(true);
    });
  });

describe('takeoffTypeValidator', () => {
  it('should return null if takeoffTypeCount is true', () => {
    component.assemblyName = 'Test Assembly';
    component.assemblyCategory = 'designation';
    component.ngOnInit();   

    component.assemblyDetailsForm.controls['takeoffTypeCount'].setValue(true);
    component.assemblyDetailsForm.controls['takeoffTypeLength'].setValue(false);

    const result = component.takeoffTypeValidator();

    expect(result).toBeNull();
  });

  it('should return null if takeoffTypeLength is true', () => {
    component.assemblyName = 'Test Assembly';
    component.assemblyCategory = 'designation';
    component.ngOnInit();   

    component.assemblyDetailsForm.controls['takeoffTypeCount'].setValue(false);
    component.assemblyDetailsForm.controls['takeoffTypeLength'].setValue(true);

    const result = component.takeoffTypeValidator();

    expect(result).toBeNull();
  });

  it('should return null if takeoffTypeLength and takeoffCount are true', () => {
    component.assemblyName = 'Test Assembly';
    component.assemblyCategory = 'designation';
    component.ngOnInit();   

    component.assemblyDetailsForm.controls['takeoffTypeCount'].setValue(true);
    component.assemblyDetailsForm.controls['takeoffTypeLength'].setValue(true);

    const result = component.takeoffTypeValidator();

    expect(result).toBeNull();
  });

  it('should return invalid if neither takeoffTypeLength and takeoffCount are true', () => {
    component.assemblyName = 'Test Assembly';
    component.assemblyCategory = 'designation';
    component.ngOnInit();   

    component.assemblyDetailsForm.controls['takeoffTypeCount'].setValue(false);
    component.assemblyDetailsForm.controls['takeoffTypeLength'].setValue(false);

    const result = component.takeoffTypeValidator();

    expect(result).toEqual({ takeoffTypeInvalid: true });
  });

});

it('should emit changeAssemblyDetails when the assembly name is changed', () => {
  const spy = jest.spyOn(component.changeAssemblyDetails, 'emit');
  component.assemblyDetailsForm.controls['assemblyName'].setValue('test value');

  expect(spy).toHaveBeenCalledWith({assemblyName: 'test value'});
});

describe('takeoffType Inputs', () => {
   it('should show designation name label when assemblyCategory is "designation"', () => {
    component.assemblyName = 'Test Designation';
    component.assemblyCategory = 'designation';
    
    component.ngOnInit();
    fixture.detectChanges();

    const designationLabel = fixture.debugElement.query(By.css('.theme-input-label')).nativeElement;
    expect(designationLabel.textContent).toContain('designationNameLabel');
    expect(designationLabel.textContent).not.toContain('assemblyNameLabel');
  });
  it('should be visible when assemblyCategory is designation and has no items', () => {
    component.assemblyCategory = 'designation';
    component.hasItems = false;

    component.ngOnInit();
    fixture.detectChanges();

    const takeoffTypeCount = fixture.debugElement.query(By.css('#takeoffTypeCount'));
    const takeoffTypeLength = fixture.debugElement.query(By.css('#takeoffTypeLength'));

    expect(takeoffTypeCount).toBeTruthy();
    expect(takeoffTypeLength).toBeTruthy();
  });

   it('should not be visible when assemblyCategory is designation and has items', () => {
    component.assemblyCategory = 'designation';
    component.hasItems = true;
    fixture.detectChanges();

    const takeoffTypeCount = fixture.nativeElement.querySelector('.takeoff-type-count');
    const takeoffTypeLength = fixture.nativeElement.querySelector('.takeoff-type-length');

    expect(takeoffTypeCount).toBeFalsy();
    expect(takeoffTypeLength).toBeFalsy();
  });

   it('should not be visible when assemblyCategory is not designation', () => {
    component.assemblyCategory = 'assembly';
     component.hasItems = false;
    fixture.detectChanges();

    const takeoffTypeCount = fixture.nativeElement.querySelector('.takeoff-type-count');
    const takeoffTypeLength = fixture.nativeElement.querySelector('.takeoff-type-length');

    expect(takeoffTypeCount).toBeFalsy();
    expect(takeoffTypeLength).toBeFalsy();
  });

});


});
