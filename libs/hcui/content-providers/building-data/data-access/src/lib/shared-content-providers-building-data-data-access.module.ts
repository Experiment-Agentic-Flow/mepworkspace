import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BuildingDataDataAccessConfig } from './config/building-data-access.config';

@NgModule({
  imports: [CommonModule],
})
export class SharedContentProvidersBuildingDataDataAccessModule {
  static forRoot(
    config: BuildingDataDataAccessConfig
  ): ModuleWithProviders<SharedContentProvidersBuildingDataDataAccessModule> {
    return {
      ngModule: SharedContentProvidersBuildingDataDataAccessModule,
      providers: [{ provide: BuildingDataDataAccessConfig, useValue: config }],
    };
  }
}
