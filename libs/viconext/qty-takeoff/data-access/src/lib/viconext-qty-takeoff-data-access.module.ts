import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { clearFeatureState, takeoffReducer, TAKEOFF_FEATURE_KEY } from './+state/takeoff.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(TAKEOFF_FEATURE_KEY, takeoffReducer, { metaReducers: [clearFeatureState] }),
  ],
})
export class ViconextQtyTakeoffDataAccessModule {}
