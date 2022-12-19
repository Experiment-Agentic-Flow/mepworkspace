import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DxNumberBoxModule } from 'devextreme-angular';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TakeoffPanelComponent } from './components/takeoff-panel/takeoff-panel.component';
import { HcuiTakeoffSharedDataAccessModule } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { TakeoffMeasureComponent } from './components/takeoff-measure/takeoff-measure.component';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedUserInterfaceMepSliderPanelModule,
    HcuiTakeoffSharedDataAccessModule,
    DxNumberBoxModule,
    SharedLegacyUiModule,
  ],
  declarations: [TakeoffPanelComponent, TakeoffMeasureComponent],
  exports: [TakeoffPanelComponent, TakeoffMeasureComponent],
})
export class HcuiTakeoffSharedFeatureModule {}
