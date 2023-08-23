import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RegionsIndustriesHelperConfig } from './config/regions-industries-helper.config';

@NgModule({
  imports: [CommonModule],
})
export class SharedEstimatingUtilitiesRegionsIndustriesModule {
  static forRoot(config: RegionsIndustriesHelperConfig): ModuleWithProviders<SharedEstimatingUtilitiesRegionsIndustriesModule> {
    return {
      ngModule: SharedEstimatingUtilitiesRegionsIndustriesModule,
      providers: [{ provide: RegionsIndustriesHelperConfig, useValue: config }],
    };
  }
}
