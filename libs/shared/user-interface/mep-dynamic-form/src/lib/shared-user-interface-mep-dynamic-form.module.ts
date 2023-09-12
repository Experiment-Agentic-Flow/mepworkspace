import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepDynamicFormComponent } from './components/mep-dynamic-form/mep-dynamic-form.component';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { FormlyModule } from '@ngx-formly/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CustomNumberInputFieldTypeComponent } from './components/field-types/number-input/number-input.component';
import { CustomFieldWrapperComponent } from './components/field-wrappers/custom-wrapper/custom-wrapper.component';
import { DxNumberBoxModule } from 'devextreme-angular';

@NgModule({
  imports: [
    CommonModule,
    FormlyBootstrapModule,
    FormlyModule.forRoot({
      // Register custom field wrapper components that house field types. 
      // Custom wrappers give us more control and how the fields are rendered e.g. layout, validation messages positioning etc.
      wrappers: [{ name: 'custom-wrapper', component: CustomFieldWrapperComponent }],
      
      // Register validation functions. The name property acts as a key to lookup the validator to associate with the field.
      // This approach has limitations in regards to injectable dependencies such as translation services.
      // We can handle this ourselves by registering a list of validators with the DI container (see providers array) and perform the lookup during field configuration
      validators: [ { name: 'customValidator', validation: (field) => { return null} }],
      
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
