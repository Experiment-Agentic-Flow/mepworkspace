import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';

import * as fromDistributorPricing from './+state/distributor-pricing.reducer';
import { DistributorPricingFacade } from './+state/distributor-pricing.facade';
import { EffectsModule } from '@ngrx/effects';
import { DistributorPricingEffects } from './+state/distributor-pricing.effects';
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
  providers: [DistributorPricingFacade, HubConnectionBuilder],
})
export class SharedContentDistributorPricingDataAccessModule {}
