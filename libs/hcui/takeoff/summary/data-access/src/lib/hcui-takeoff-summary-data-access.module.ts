import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { summaryReducer, SUMMARY_FEATURE_KEY, initialState } from './+state/summary.reducer';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SummaryEffects } from './+state/summary.effects';
import { SignalREffects } from 'ngrx-signalr-core';
import * as fromPricingUpdate from './+state/pricing-update/pricing-update.reducer';
import { PricingUpdateEffects } from './+state/pricing-update/pricing-update.effects';
import { SummaryApi } from '@hcworkspace/hcui/takeoff/summary/api';
import { SummaryApiService } from './api-services/summary-api.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromPricingUpdate.PRICING_UPDATE_KEY,
      fromPricingUpdate.reducer,
      {
        initialState: fromPricingUpdate.initialState,
      }
    ),
    StoreModule.forFeature(SUMMARY_FEATURE_KEY, summaryReducer, { initialState }),
    EffectsModule.forFeature([SignalREffects, SummaryEffects, PricingUpdateEffects]),
  ],
  providers: [
    { provide: SummaryApi, useClass: SummaryApiService },
  ],
})
export class HcuiTakeoffSummaryDataAccessModule {}
