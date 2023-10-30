import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MepDynamicFormComponent } from './mep-dynamic-form.component';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { FormlyForm } from '@ngx-formly/core';
import { MockComponent } from 'ng-mocks';
import { FieldsService } from '../../../../../../../hcui/takeoff/hvac/feature/src/lib/services/fields.service';

describe('MepDynamicFormComponent', () => {
  let component: MepDynamicFormComponent;
  let fixture: ComponentFixture<MepDynamicFormComponent>;
  const fieldsServiceStub = { 
    getFields() {
      return [
        {
          fieldGroupClassName: 'field-group',
          fieldGroup: [
            {
              key: 'w1',
              type: 'customNumberInput', //custom input type uses the custom wrapper, this is configured in the SharedUserInterfaceMepDynamicFormModule
              defaultValue: 10,
              props: {
                required: true,
                id: 'w1',
                label: 'W1',
                min: 1,
                max: 10000,
                maxIntegerDigits: 5,
                numberFormat: '#,##0.##',
              },
            },
            {
              key: 'h1',
              type: 'customNumberInput',
              defaultValue: 20,
              props: {
                required: true,
                id: 'h1',
                label: 'H1',
                min: 1,
                max: 10000,
                maxIntegerDigits: 5,
                numberFormat: '#,##0.##',
              },
            },
          ],
        },
      ];
    }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        MepDynamicFormComponent,
        MockComponent(FormlyForm),
      ],
      providers: [
        { provide: FieldsService, useFactory: () => fieldsServiceStub },
      ]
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

    it('should set the fields on the formly form', () => {
      const fixture = TestBed.createComponent(MepDynamicFormComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    
      const formlyForm = fixture.debugElement
        .query(By.directive(FormlyForm))
        .injector.get(FormlyForm);

      formlyForm.fields.forEach(fields => {
        fields.fieldGroup.forEach(field => {
          expect(field.props).toEqual({
              min: field.props.min,
              max: field.props.max,
              required: field.props.required,
              id: field.key,
              label: field.key.toString().toUpperCase(),
              maxIntegerDigits: 5,
              numberFormat: '#,##0.##'
          });
        });
      });
      
      expect(formlyForm.fields.length).toEqual(4);
      expect(formlyForm.fields[0].fieldGroup.length).toEqual(2);     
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
