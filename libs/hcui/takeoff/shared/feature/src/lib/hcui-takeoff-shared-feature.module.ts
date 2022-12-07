import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { CommonModule } from '@angular/common';
import { TakeoffPanelComponent } from './components/takeoff-panel/takeoff-panel.component';
import { HcuiTakeoffSharedDataAccessModule } from '@hcworkspace/hcui/takeoff/shared/data-access';

@NgModule({
  imports: [
    CommonModule,
    FormsModule, 
    ReactiveFormsModule, 
    SharedUserInterfaceMepSliderPanelModule,
    HcuiTakeoffSharedDataAccessModule
  ],
  declarations: [TakeoffPanelComponent],
  exports: [TakeoffPanelComponent]
})
export class HcuiTakeoffSharedFeatureModule {}
