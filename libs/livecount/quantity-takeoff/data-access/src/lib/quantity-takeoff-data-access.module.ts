import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { QuantityTakeoffManagerEffects } from './+state/quantity-takeoff-manager/quantity-takeoff-manager.effects';
import { QuantityTakeoffManagerFacade } from './+state/quantity-takeoff-manager/quantity-takeoff-manager.facade';
import { QuantityTakeoffApiService } from './api-services/quantity-takeoff-api.service';
import { QuantityTakeoffApi } from '@hcworkspace/livecount/quantity-takeoff/api';
import { QuantityTakeoffOPFSService } from './services/quantity-takeoff-opfs.service';
import { QUANTITY_TAKEOFF_MANAGER_FEATURE_KEY } from './+state/quantity-takeoff-manager/quantity-takeoff-manager.selectors';
import { quantityTakeoffManagerReducer } from './+state/quantity-takeoff-manager/quantity-takeoff-manager.reducer';
import { CustomPropertiesEffects } from './+state/custom-properties/custom-properties.effects';
import { CustomPropertiesFacade } from './+state/custom-properties/custom-properties.facade';
import { CUSTOM_PROPERTIES_FEATURE_KEY } from './+state/custom-properties/custom-properties.selectors';
import { customPropertiesReducer } from './+state/custom-properties/custom-properties.reducer';
import { MergePropertiesEffects } from './+state/merge-properties/merge-properties.effects';
import { MergePropertiesFacade } from './+state/merge-properties/merge-properties.facade';
import {
  mergePropertiesReducer,
  MERGE_PROPERTIES_FEATURE_KEY,
} from './+state/merge-properties/merge-properties.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(QUANTITY_TAKEOFF_MANAGER_FEATURE_KEY, quantityTakeoffManagerReducer),
    StoreModule.forFeature(CUSTOM_PROPERTIES_FEATURE_KEY, customPropertiesReducer),
    StoreModule.forFeature(MERGE_PROPERTIES_FEATURE_KEY, mergePropertiesReducer),
    EffectsModule.forFeature([QuantityTakeoffManagerEffects, CustomPropertiesEffects, MergePropertiesEffects]),
  ],
  providers: [
    QuantityTakeoffManagerFacade,
    CustomPropertiesFacade,
    MergePropertiesFacade,
    QuantityTakeoffOPFSService,
    { provide: QuantityTakeoffApi, useExisting: QuantityTakeoffApiService },
  ],
})
export class QuantityTakeoffDataAccessModule {}
