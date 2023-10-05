import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ItemInfoComponent } from './components/item-info.component';

@NgModule({
  imports: [CommonModule],
  declarations: [ItemInfoComponent],
  exports: [ItemInfoComponent],
})
export class SharedUserInterfaceMepItemInfoModule {}
