import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalTemplateComponent } from './confirmdenyinput/confirmdenyinputmodal.template';

@NgModule({
  imports: [
    CommonModule
  ],
  declarations: [ModalTemplateComponent],
  entryComponents: [ModalTemplateComponent]
})
export class TemplatesModule {}
