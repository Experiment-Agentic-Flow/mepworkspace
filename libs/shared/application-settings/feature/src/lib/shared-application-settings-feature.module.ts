import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@ngneat/transloco';

import { SharedUiModule } from '@hcworkspace/shared/ui';
import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';

import { RegionSelectionComponent } from './region-selection/region-selection.component';

@NgModule({
  imports: [
    CommonModule,
    SharedUiModule,
    SharedApplicationSettingsDataAccessModule,
    TranslocoModule
  ],
  declarations: [RegionSelectionComponent],
})
export class SharedApplicationSettingsFeatureModule { }
