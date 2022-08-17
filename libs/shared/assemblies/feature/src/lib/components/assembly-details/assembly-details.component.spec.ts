/* tslint:disable:no-unused-variable */
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { TranslocoTestingModule } from '@ngneat/transloco';

import { AssemblyDetailsComponent } from './assembly-details.component';

describe('AssemblyDetailsComponent', () => {
  let component: AssemblyDetailsComponent;
  let fixture: ComponentFixture<AssemblyDetailsComponent>;

  beforeEach(
    waitForAsync(() => {
      const formBuilder: FormBuilder = new FormBuilder();
      TestBed.configureTestingModule({
        declarations: [AssemblyDetailsComponent],
        providers: [{ provide: FormBuilder, useFactory: () => formBuilder }],
        imports: [TranslocoTestingModule],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(AssemblyDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit a validateAssembly event if details in the assembly grid have changed', () => {
    spyOn(component.validateAssembly, 'emit');

    component.onValidateAssembly(true);

    expect(component.validateAssembly.emit).toHaveBeenCalled();
  });
});
