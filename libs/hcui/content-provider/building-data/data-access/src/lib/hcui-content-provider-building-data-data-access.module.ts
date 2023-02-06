import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BuildingDataDataAccessConfig } from './config/building-data-access.config';

@NgModule({
  imports: [CommonModule],
})
export class HcuiContentProviderBuildingDataDataAccessModule {
  static forRoot(
    config: BuildingDataDataAccessConfig
  ): ModuleWithProviders<HcuiContentProviderBuildingDataDataAccessModule> {
    return {
      ngModule: HcuiContentProviderBuildingDataDataAccessModule,
      providers: [{ provide: BuildingDataDataAccessConfig, useValue: config }],
    };
  }
}
