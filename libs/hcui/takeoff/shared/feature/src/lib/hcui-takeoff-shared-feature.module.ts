import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { CommonModule } from '@angular/common';
import { SharedTakeoffPanelComponent } from './components/shared-takeoff-panel/shared-takeoff-panel.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule, 
    ReactiveFormsModule, 
    SharedUserInterfaceMepSliderPanelModule,
  ],
  declarations: [SharedTakeoffPanelComponent],
  exports: [SharedTakeoffPanelComponent]
})
export class HcuiTakeoffSharedFeatureModule {}
