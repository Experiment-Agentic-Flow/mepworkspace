import { EstimateTakeoffConfig } from './config/estimate-takeoff.config';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

@NgModule({
  imports: [CommonModule]
})
export class HcuiEstimateTakeoffDataAccessModule {
  static forRoot(config: EstimateTakeoffConfig): ModuleWithProviders<HcuiEstimateTakeoffDataAccessModule> {
    return {
      ngModule: HcuiEstimateTakeoffDataAccessModule,
      providers: [{ provide: EstimateTakeoffConfig, useValue: config }]
    };
  }
}
