import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { EstimateTakeoffEffects } from './+state/estimate-takeoff.effects';
import { ESTIMATETAKEOFF_FEATURE_KEY, estimatesTakeoffReducer } from './+state/estimate-takeoff.reducer';
import { EstimateTakeoffConfig } from './config/estimate-takeoff.config';
import { EstimateTakeoffAssembliesEffects } from './+state/estimate-takeoff.assemblies.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(ESTIMATETAKEOFF_FEATURE_KEY, estimatesTakeoffReducer),
    EffectsModule.forFeature([EstimateTakeoffEffects, EstimateTakeoffAssembliesEffects]),
  ],
})
export class HcuiTakeoffEstimateDataAccessModule {
  static forRoot(config: EstimateTakeoffConfig): ModuleWithProviders<HcuiTakeoffEstimateDataAccessModule> {
    return {
      ngModule: HcuiTakeoffEstimateDataAccessModule,
      providers: [{ provide: EstimateTakeoffConfig, useValue: config }],
    };
  }
}
