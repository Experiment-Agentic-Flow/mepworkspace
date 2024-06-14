import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { EstimateTakeoffEffects } from './+state/estimate-takeoff.effects';
import { ESTIMATETAKEOFF_FEATURE_KEY, estimatesTakeoffReducer } from './+state/estimate-takeoff.reducer';
import { EstimateTakeoffAssembliesEffects } from './+state/estimate-takeoff.assemblies.effects';
import { EstimateTakeoffApiService } from './api-service/estimate-takeoff-api.service';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(ESTIMATETAKEOFF_FEATURE_KEY, estimatesTakeoffReducer),
    EffectsModule.forFeature([EstimateTakeoffEffects, EstimateTakeoffAssembliesEffects]),
  ],
  providers: [{ provide: EstimateTakeoffApi, useExisting: EstimateTakeoffApiService }]
})
export class HcuiTakeoffEstimateDataAccessModule {
}
