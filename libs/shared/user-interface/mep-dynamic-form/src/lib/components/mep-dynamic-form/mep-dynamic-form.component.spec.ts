import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { MepDynamicFormComponent } from './mep-dynamic-form.component';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { FormlyForm } from '@ngx-formly/core';
import { MockComponent } from 'ng-mocks';

describe('MepDynamicFormComponent', () => {
  let component: MepDynamicFormComponent;
  let fixture: ComponentFixture<MepDynamicFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        MepDynamicFormComponent,
        MockComponent(FormlyForm),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MepDynamicFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('formly-form', () => {
    it('should set the model on the formly form', () => {
      const expectedModel = {
        test: "test"
      };

      const fixture = TestBed.createComponent(MepDynamicFormComponent);
      component = fixture.componentInstance;
      component.formModel = expectedModel;
      fixture.detectChanges();
    
      const formlyForm = fixture.debugElement
        .query(By.directive(FormlyForm))
        .injector.get(FormlyForm);

      expect(formlyForm.model).toBe(expectedModel);
    });

    it('should set the fields on the formly form and contain 4 fieldGroups of size 2', () => {
      const fixture = TestBed.createComponent(MepDynamicFormComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    
      const formlyForm = fixture.debugElement
        .query(By.directive(FormlyForm))
        .injector.get(FormlyForm);

      formlyForm.fields.forEach(fields => {
        fields.fieldGroup.forEach(field => {
          expect(field.props).toEqual({
              id: field.key,
              label: field.key.toString().toUpperCase(),
              defaultValue: field.props.defaultValue,
              maxIntegerDigits: 5,
              numberFormat: {
                type: "fixedPoint",
                precision: 2
            }
          });
        });
      })

      expect(formlyForm.fields.length).toEqual(4);
      expect(formlyForm.fields[0].fieldGroup.length).toEqual(2);
      expect(formlyForm.fields[1].fieldGroup.length).toEqual(2);
      expect(formlyForm.fields[2].fieldGroup.length).toEqual(2);
      expect(formlyForm.fields[3].fieldGroup.length).toEqual(2);
      expect(formlyForm.fields).toBe(component.fields);
    });

    it('should set the form on the formly form', () => {
      const expectedForm = new FormGroup({});
      const fixture = TestBed.createComponent(MepDynamicFormComponent);
      component = fixture.componentInstance;
      component.form = expectedForm;
      fixture.detectChanges();
    
      const formlyForm = fixture.debugElement
        .query(By.directive(FormlyForm))
        .injector.get(FormlyForm);

      expect(formlyForm.form).toBe(expectedForm);
    });
  });
});
