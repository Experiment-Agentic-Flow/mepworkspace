import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { bidBreakdownReducer, BID_BREAKDOWN_FEATURE_KEY } from './+state/bid-breakdown.reducer';
import { BidBreakdownEffects } from './+state/bid-breakdown.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(BID_BREAKDOWN_FEATURE_KEY, bidBreakdownReducer),
    EffectsModule.forFeature([BidBreakdownEffects])
  ],
})
export class HcuiBidBreakdownDataAccessModule {}
