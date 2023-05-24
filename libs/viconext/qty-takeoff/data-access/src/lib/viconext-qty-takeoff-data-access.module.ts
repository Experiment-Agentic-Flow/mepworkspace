import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { clearFeatureState, quantityTakeoffReducer, QUANTITY_TAKEOFF_FEATURE_KEY } from './+state/quantity-takeoff.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(QUANTITY_TAKEOFF_FEATURE_KEY, quantityTakeoffReducer, { metaReducers: [clearFeatureState] }),
  ]
})
export class ViconextQtyTakeoffDataAccessModule {}
