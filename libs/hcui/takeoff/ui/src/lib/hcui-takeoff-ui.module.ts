import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AssemblyDetailsComponent } from './components/assembly-details/assembly-details.component';
import { TakeoffAddCustomItemComponent } from './components/takeoff-add-custom-item/takeoff-add-custom-item.component';
import { TakeoffAddItemComponent } from './components/takeoff-add-item/takeoff-add-item.component';

@NgModule({
  imports: [CommonModule],
  declarations: [
    AssemblyDetailsComponent,
    TakeoffAddCustomItemComponent,
    TakeoffAddItemComponent
  ],
  exports: [
    AssemblyDetailsComponent,
    TakeoffAddCustomItemComponent,
    TakeoffAddItemComponent
  ]
})
export class HcuiTakeoffUiModule {}
