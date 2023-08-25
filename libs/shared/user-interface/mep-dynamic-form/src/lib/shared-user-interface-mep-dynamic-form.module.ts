import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepDynamicFormComponent } from './components/mep-dynamic-form/mep-dynamic-form.component';

@NgModule({
  imports: [CommonModule],
  declarations:[
    MepDynamicFormComponent
  ],
  exports:[
    MepDynamicFormComponent,
  ]
})
export class SharedUserInterfaceMepDynamicFormModule {}
