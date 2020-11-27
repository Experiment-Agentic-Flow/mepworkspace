import { WbsEffects } from './+state/wbs.effects';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import * as fromWbs from './+state/wbs.reducer';
import { EffectsModule } from '@ngrx/effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromWbs.wbsFeatureKey, fromWbs.reducer, {
      initialState: fromWbs.initialState
    }),
    EffectsModule.forFeature([WbsEffects])
  ]
})
export class HcuiWbsDataAccessModule {}
