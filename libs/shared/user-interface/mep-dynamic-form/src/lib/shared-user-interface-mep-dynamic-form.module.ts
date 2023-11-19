import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepDynamicFormComponent } from './components/mep-dynamic-form/mep-dynamic-form.component';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CustomNumberInputFieldTypeComponent } from './components/field-types/number-input/number-input.component';
import { CustomFieldWrapperComponent } from './components/field-wrappers/custom-wrapper/custom-wrapper.component';
import { DxNumberBoxModule } from 'devextreme-angular';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';


export function minValidationMessage(error: any, field: FormlyFieldConfig) {
  return `${field.props.label} must be greater than or equal to ${field.props.min}`;
}

export function maxValidationMessage(error: any, field: FormlyFieldConfig) {
  return `${field.props.label} must be less than or equal to ${field.props.max}`;
}
@NgModule({
  imports: [
    CommonModule,
    FormlyBootstrapModule,
    FormlyModule.forRoot({
      // Register custom field wrapper components that house field types. 
      // Custom wrappers give us more control and how the fields are rendered e.g. layout, validation messages positioning etc.
      wrappers: [{ name: 'custom-wrapper', component: CustomFieldWrapperComponent }],
      validationMessages: [
        { name: 'required', message: 'This field is required' },
        { name: 'min', message: minValidationMessage },
        { name: 'max', message: maxValidationMessage },
      ],
     
      // Register custom field types. 
      // The name property acts as a key which when declared as part of the formlyFieldConfig is used to resolve the correct component and project it into the wrapper component specified.
      // If no wrapper is specified here then either the formly default wrapper will be used OR the wrapper declared at the form field configuration level
      // The complete set of types should be extracted into another file so that we can simply specify a reference to an array of custom types.
      types: [
        {
          name: 'customNumberInput',
          component: CustomNumberInputFieldTypeComponent,
          wrappers: ['custom-wrapper'],
        },
      ],
    }),
    ReactiveFormsModule,
    SharedLegacyUiModule,
    DxNumberBoxModule,
  ],
  declarations:[
    MepDynamicFormComponent,
    CustomNumberInputFieldTypeComponent,
    CustomFieldWrapperComponent,
  ],
  exports:[
    MepDynamicFormComponent,
  ]
})
export class SharedUserInterfaceMepDynamicFormModule {}
