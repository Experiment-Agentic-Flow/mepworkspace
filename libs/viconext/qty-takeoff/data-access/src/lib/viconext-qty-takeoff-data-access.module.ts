import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { quantityTakeoffReducer, QUANTITY_TAKEOFF_FEATURE_KEY, clearPanelRelatedFeatureState } from './+state/quantity-takeoff.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(QUANTITY_TAKEOFF_FEATURE_KEY, quantityTakeoffReducer, { metaReducers: [clearPanelRelatedFeatureState] }),
  ]
})
export class ViconextQtyTakeoffDataAccessModule {}
