import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';

import * as fromDistributorPricing from './+state/distributor-pricing.reducer';
import { DistributorPricingDataAccessConfig } from './config/distributor-pricing-data-access.config';
import { DistributorPricingFacade } from './+state/distributor-pricing.facade';
import { EffectsModule } from '@ngrx/effects';
import { DistributorPricingEffects } from './+state/distributor-pricing.effects';
import { DistributorPricingSignalrBuilderService } from './services/distributor-pricing-signalr-builder.service';
import { HubConnectionBuilder } from '@microsoft/signalr';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromDistributorPricing.DISTRIBUTOR_PRICING_FEATURE_KEY,
      fromDistributorPricing.distributorPricingReducer
    ),
    EffectsModule.forFeature([DistributorPricingEffects]),
  ],
  providers: [DistributorPricingFacade, DistributorPricingSignalrBuilderService, HubConnectionBuilder],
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
