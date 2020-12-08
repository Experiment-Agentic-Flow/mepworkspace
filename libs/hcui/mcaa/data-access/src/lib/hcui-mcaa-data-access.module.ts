import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { McaaDataAccessConfig } from './config/mcaa-data-access.config';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { McaaEffects } from './+state/mcaa.effects';
import { mcaaReducer, MCAA_FEATURE_KEY } from './+state/mcaa.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(MCAA_FEATURE_KEY, mcaaReducer),
    EffectsModule.forFeature([McaaEffects])
  ]
})
export class HcuiMcaaDataAccessModule {
  static forRoot(config: McaaDataAccessConfig): ModuleWithProviders<HcuiMcaaDataAccessModule> {
    return {
      ngModule: HcuiMcaaDataAccessModule,
      providers: [{ provide: McaaDataAccessConfig, useValue: config }]
    };
  }
}
