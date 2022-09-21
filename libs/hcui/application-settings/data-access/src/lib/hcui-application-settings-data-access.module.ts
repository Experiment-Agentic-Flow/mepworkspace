import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';


@NgModule({
  imports: [
    CommonModule,
    SharedApplicationSettingsDataAccessModule
  ],
})
export class HcuiApplicationSettingsDataAccessModule {}
