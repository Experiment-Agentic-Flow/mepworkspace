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

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(QUANTITY_TAKEOFF_MANAGER_FEATURE_KEY, quantityTakeoffManagerReducer),
    EffectsModule.forFeature([QuantityTakeoffManagerEffects]),
  ],
  providers: [QuantityTakeoffManagerFacade, QuantityTakeoffOPFSService, { provide: QuantityTakeoffApi, useExisting: QuantityTakeoffApiService }],
})
export class QuantityTakeoffDataAccessModule {}
