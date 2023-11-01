import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { StoreModule } from '@ngrx/store';
import {
  quantityTakeoffReducer,
  QUANTITY_TAKEOFF_FEATURE_KEY,
  clearPanelRelatedFeatureState,
} from './+state/quantity-takeoff.reducer';
import { QuantityTakeoffConfig } from './config/quantity-takeoff.config';
import { EffectsModule } from '@ngrx/effects';
import { QuantityTakeoffManagerEffects } from './+state/quantity-takeoff-manager/quantity-takeoff-manager.effects';
import { QuantityTakeoffEffects } from './+state/quantity-takeoff.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(QUANTITY_TAKEOFF_FEATURE_KEY, quantityTakeoffReducer, {
      metaReducers: [clearPanelRelatedFeatureState],
    }),
    EffectsModule.forFeature([QuantityTakeoffEffects, QuantityTakeoffManagerEffects]),
  ],
})
export class QuantityTakeoffDataAccessModule {
  static forRoot(config: QuantityTakeoffConfig): ModuleWithProviders<QuantityTakeoffDataAccessModule> {
    return {
      ngModule: QuantityTakeoffDataAccessModule,
      providers: [{ provide: QuantityTakeoffConfig, useValue: config }],
    };
  }
}
