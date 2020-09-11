import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

import { EstimatesEffects } from './+state/estimates.effects';
import { estimatesReducer, ESTIMATE_FEATURE_KEY, initialStateEst } from './+state/estimates.reducer';
import { EstimatesConfig } from './config/estimatesConfig';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(ESTIMATE_FEATURE_KEY, estimatesReducer, { initialState: initialStateEst }),
    EffectsModule.forFeature([EstimatesEffects])
  ]
})
export class HcuiEstimatesDataAccessModule {
  static forRoot(config: EstimatesConfig): ModuleWithProviders<HcuiEstimatesDataAccessModule> {
    return {
      ngModule: HcuiEstimatesDataAccessModule,
      providers: [{ provide: EstimatesConfig, useValue: config }]
    };
  }
}
