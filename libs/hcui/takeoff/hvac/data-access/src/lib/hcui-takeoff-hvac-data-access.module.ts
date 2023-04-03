import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EffectsModule } from '@ngrx/effects';
import { HvacTakeoffEffects } from './+state/hvac-takeoff.effects';
import { StoreModule } from '@ngrx/store';
import { hvacTakeoffReducer, HVAC_TAKEOFF_FEATURE_KEY } from './+state/hvac-takeoff.reducer';
import { clearTakeoffFeatureState } from '@hcworkspace/hcui/takeoff/shared/data-access';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(HVAC_TAKEOFF_FEATURE_KEY, hvacTakeoffReducer, {
      metaReducers: [clearTakeoffFeatureState],
    }),
    EffectsModule.forFeature([HvacTakeoffEffects]),
  ],
})
export class HcuiTakeoffHvacDataAccessModule {}
