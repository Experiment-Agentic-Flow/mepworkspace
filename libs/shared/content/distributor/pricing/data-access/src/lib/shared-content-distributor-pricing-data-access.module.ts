import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DistributorPricingDataAccessConfig } from './config/distributor-pricing-data-access.config';

@NgModule({
  imports: [CommonModule],
})
export class SharedContentDistributorPricingDataAccessModule {
  static forRoot(
    config: DistributorPricingDataAccessConfig
  ): ModuleWithProviders<SharedContentDistributorPricingDataAccessModule> {
    return {
      ngModule: SharedContentDistributorPricingDataAccessModule,
      providers: [{ provide: DistributorPricingDataAccessConfig, useValue: config }],
    };
  }
}
