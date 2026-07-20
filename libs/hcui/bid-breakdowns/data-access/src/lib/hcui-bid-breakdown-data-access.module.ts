import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { bidBreakdownReducer, BID_BREAKDOWN_FEATURE_KEY } from './+state/bid-breakdown.reducer';
import { BidBreakdownEffects } from './+state/bid-breakdown.effects';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(BID_BREAKDOWN_FEATURE_KEY, bidBreakdownReducer),
    EffectsModule.forFeature([BidBreakdownEffects]),
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class HcuiBidBreakdownDataAccessModule {}
