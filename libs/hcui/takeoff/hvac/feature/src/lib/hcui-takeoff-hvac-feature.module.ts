import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HvacTakeoffComponent } from './components/hvac-takeoff/hvac-takeoff.component';
import { SharedContentSearchFeatureModule } from '@hcworkspace/shared/content-search/feature';

@NgModule({
  imports: [
    CommonModule,
    SharedContentSearchFeatureModule
  ],
  declarations: [
    HvacTakeoffComponent
  ],
  exports: [
    HvacTakeoffComponent
  ],
})
export class HcuiTakeoffHvacFeatureModule {}
