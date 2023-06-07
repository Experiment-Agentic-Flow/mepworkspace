import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { StoreModule } from '@ngrx/store';
import {
  quantityTakeoffReducer,
  QUANTITY_TAKEOFF_FEATURE_KEY,
  clearPanelRelatedFeatureState,
} from './+state/quantity-takeoff.reducer';
import { QuantityTakeoffConfig } from './config/quantity-takeoff.config';
import { QuantityTakeoffEffects } from './+state/quantity-takeoff.effects';
import { EffectsModule } from '@ngrx/effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(QUANTITY_TAKEOFF_FEATURE_KEY, quantityTakeoffReducer, {
      metaReducers: [clearPanelRelatedFeatureState],
    }),
    EffectsModule.forFeature([QuantityTakeoffEffects]),
  ],
})
export class ViconextQtyTakeoffDataAccessModule {
  static forRoot(config: QuantityTakeoffConfig): ModuleWithProviders<ViconextQtyTakeoffDataAccessModule> {
    return {
      ngModule: ViconextQtyTakeoffDataAccessModule,
      providers: [{ provide: QuantityTakeoffConfig, useValue: config }],
    };
  }
}
