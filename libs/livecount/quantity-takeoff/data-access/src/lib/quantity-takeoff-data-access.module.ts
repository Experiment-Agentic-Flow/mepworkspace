import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { StoreModule } from '@ngrx/store';
import {
  quantityTakeoffReducer,
  QUANTITY_TAKEOFF_FEATURE_KEY,
  clearPanelRelatedFeatureState,
} from './+state/quantity-takeoff.reducer';
import { EffectsModule } from '@ngrx/effects';
import { QuantityTakeoffManagerEffects } from './+state/quantity-takeoff-manager/quantity-takeoff-manager.effects';
import { QuantityTakeoffEffects } from './+state/quantity-takeoff.effects';
import { QuantityTakeoffManagerFacade } from './+state/quantity-takeoff-manager/quantity-takeoff-manager.facade';
import { QuantityTakeoffApiService } from './api-services/quantity-takeoff-api.service';
import { QuantityTakeoffApi } from '@hcworkspace/livecount/quantity-takeoff/api';
import { QuantityTakeoffOPFSService } from './services/quantity-takeoff-opfs.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(QUANTITY_TAKEOFF_FEATURE_KEY, quantityTakeoffReducer, {
      metaReducers: [clearPanelRelatedFeatureState],
    }),
    EffectsModule.forFeature([QuantityTakeoffEffects, QuantityTakeoffManagerEffects]),
  ],
  providers: [QuantityTakeoffManagerFacade, QuantityTakeoffOPFSService, { provide: QuantityTakeoffApi, useExisting: QuantityTakeoffApiService }],
})
export class QuantityTakeoffDataAccessModule {}
