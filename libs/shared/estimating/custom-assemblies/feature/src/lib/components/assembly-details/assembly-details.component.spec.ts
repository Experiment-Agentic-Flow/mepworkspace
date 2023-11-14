/* tslint:disable:no-unused-variable */
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { AssemblyDetailsComponent } from './assembly-details.component';

describe('AssemblyDetailsComponent', () => {
  let component: AssemblyDetailsComponent;
  let fixture: ComponentFixture<AssemblyDetailsComponent>;

  beforeEach(waitForAsync(() => {
    const formBuilder: FormBuilder = new FormBuilder();
    TestBed.configureTestingModule({
      providers: [
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
      imports: [AssemblyDetailsComponent, TranslocoTestingModule, ReactiveFormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    TestBed.overrideComponent(AssemblyDetailsComponent, {
      set: {
        imports: [],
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
      const spy = spyOn(component.validateAssembly, 'emit');

      component.onValidateAssembly(true);

      expect(spy).toHaveBeenCalledWith(true);
    });
  });

  describe('onChangeAssemblyName', () => {
    it('should emit changeAssemblyName', () => {
      const spy = spyOn(component.changeAssemblyName, 'emit');

      component.onChangeAssemblyName('test');

      expect(spy).toHaveBeenCalledWith('test');
    });
  });
});
