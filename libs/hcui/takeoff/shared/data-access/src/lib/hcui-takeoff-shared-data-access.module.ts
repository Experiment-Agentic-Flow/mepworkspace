import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SharedTakeoffEffects } from './+state/shared-takeoff.effects';
import { clearFeatureState, sharedTakeoffReducer, SHARED_TAKEOFF_FEATURE_KEY } from './+state/shared-takeoff.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(SHARED_TAKEOFF_FEATURE_KEY, sharedTakeoffReducer, { metaReducers: [clearFeatureState] }),
    EffectsModule.forFeature([SharedTakeoffEffects]),
  ],
})
export class HcuiTakeoffSharedDataAccessModule {}
