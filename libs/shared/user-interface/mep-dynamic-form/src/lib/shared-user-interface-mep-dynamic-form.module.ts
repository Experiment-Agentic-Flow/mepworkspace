import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepDynamicFormComponent } from './components/mep-dynamic-form/mep-dynamic-form.component';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { FormlyModule } from '@ngx-formly/core';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
  imports: [
    CommonModule,
    FormlyBootstrapModule,
    FormlyModule.forRoot(),
    ReactiveFormsModule
  ],
  declarations:[
    MepDynamicFormComponent,
  ],
  exports:[
    MepDynamicFormComponent,
  ]
})
export class SharedUserInterfaceMepDynamicFormModule {}
