import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { DirectCostsEffects } from './+state/direct-costs.effects';
import { DIRECT_COSTS_FEATURE_KEY, estimatesTakeoffReducer } from './+state/direct-costs.reducer';
import { DirectCostsConfig } from './config/direct-costs.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(DIRECT_COSTS_FEATURE_KEY, estimatesTakeoffReducer),
    EffectsModule.forFeature([DirectCostsEffects]),
  ],
})
export class HcuiDirectCostsDataAccessModule {
  static forRoot(config: DirectCostsConfig): ModuleWithProviders<HcuiDirectCostsDataAccessModule> {
    return {
      ngModule: HcuiDirectCostsDataAccessModule,
      providers: [{ provide: DirectCostsConfig, useValue: config }],
    };
  }
}
