import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { BroadcastEffects } from './+state/broadcast/broadcast.effects';
import { clearFeatureState, coreTakeoffReducer, CORE_TAKEOFF_FEATURE_KEY, preserveMeasureOnExternalCommit } from './+state/core-takeoff.reducer';
import { CoreTakeoffApiService } from './api-service/core-takeoff-api.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(CORE_TAKEOFF_FEATURE_KEY, coreTakeoffReducer, 
      { metaReducers: [clearFeatureState, preserveMeasureOnExternalCommit] }),
    EffectsModule.forFeature([BroadcastEffects]),
  ],
  providers: [
    CoreTakeoffApiService,
    { provide: CoreTakeoffApi, useExisting: CoreTakeoffApiService },
  ],
})
export class HcuiTakeoffCoreDataAccessModule {}
