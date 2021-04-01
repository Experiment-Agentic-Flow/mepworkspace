import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromDirectCosts from './+state/direct-costs.reducer';
import { DirectCostsEffects } from './+state/direct-costs.effects';
import { DirectCostsFacade } from './+state/direct-costs.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromDirectCosts.DIRECT_COSTS_FEATURE_KEY, fromDirectCosts.reducer),
    EffectsModule.forFeature([DirectCostsEffects]),
  ],
  providers: [DirectCostsFacade],
})
export class HcuiDirectCostsDataAccessModule {}
