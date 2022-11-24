import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { EstimateTakeoffEffects } from './+state/estimate-takeoff.effects';
import { ESTIMATETAKEOFF_FEATURE_KEY, estimatesTakeoffReducer } from './+state/estimate-takeoff.reducer';
import { EstimateTakeoffConfig } from './config/estimate-takeoff.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(ESTIMATETAKEOFF_FEATURE_KEY, estimatesTakeoffReducer),
    EffectsModule.forFeature([EstimateTakeoffEffects]),
  ],
})
export class HcuiEstimateTakeoffDataAccessModule {
  static forRoot(config: EstimateTakeoffConfig): ModuleWithProviders<HcuiEstimateTakeoffDataAccessModule> {
    return {
      ngModule: HcuiEstimateTakeoffDataAccessModule,
      providers: [{ provide: EstimateTakeoffConfig, useValue: config }],
    };
  }
}
