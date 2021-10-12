import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { RegionSelectionComponent } from './region-selection/region-selection.component';

@NgModule({
  imports: [CommonModule, SharedUiModule],
  declarations: [RegionSelectionComponent],
})
export class SharedApplicationSettingsFeatureModule {}
