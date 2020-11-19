import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CreateCustomItemComponent } from './components/create-custom-item/create-custom-item.component';

@NgModule({
  imports: [CommonModule],
  declarations: [CreateCustomItemComponent],
  exports: [CreateCustomItemComponent]
})
export class HcuiSharedUiModule {}
