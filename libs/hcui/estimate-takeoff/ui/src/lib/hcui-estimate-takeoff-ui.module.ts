import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TakeoffToolbarComponent } from './componets/takeoff-toolbar/takeoff-toolbar.component';
import { DxToolbarModule } from 'devextreme-angular';

@NgModule({
  imports: [CommonModule, DxToolbarModule],
  declarations: [TakeoffToolbarComponent],
  exports:[TakeoffToolbarComponent]
})
export class HcuiEstimateTakeoffUiModule {}
