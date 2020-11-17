import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

import { EstimateTakeoffEffects } from './+state/estimate-takeoff.effects';
import { EstimateTakeoffFacade } from './+state/estimate-takeoff.facade';
import { ESTIMATETAKEOFF_FEATURE_KEY, estimatesTakeoffReducer } from './+state/estimate-takeoff.reducer';
import { EstimateTakeoffConfig } from './config/estimate-takeoff.config';
import { EstimateTakeoffService } from './services/estimate-takeoff.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(ESTIMATETAKEOFF_FEATURE_KEY, estimatesTakeoffReducer),
    EffectsModule.forFeature([EstimateTakeoffEffects])
  ]
})
export class HcuiEstimateTakeoffDataAccessModule {
  static forRoot(config: EstimateTakeoffConfig): ModuleWithProviders {
    return {
      ngModule: HcuiEstimateTakeoffDataAccessModule,
      providers: [{ provide: EstimateTakeoffConfig, useValue: config }]
    };
  }
}
