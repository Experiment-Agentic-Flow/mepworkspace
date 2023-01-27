import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import * as HvacState from './+state/hvac-takeoff.reducer';
import { EffectsModule } from '@ngrx/effects';
import { HvacTakeoffEffects } from './+state/hvac-takeoff.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(HvacState.HVAC_TAKEOFF_FEATURE_KEY, HvacState.hvacTakeoffReducer),
    EffectsModule.forFeature([HvacTakeoffEffects]),
  ],
})
export class HcuiTakeoffHvacDataAccessModule {}