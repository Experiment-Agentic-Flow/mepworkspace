import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import * as fromHvacStandards from './+state/hvac-standards.reducer';
import { EffectsModule } from '@ngrx/effects';
import { HvacStandardsEffects } from './+state/hvac-standards.effects';
import { HvacStandardsConfig } from './config/hvac-standards.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromHvacStandards.HVAC_STANDARDS_FEATURE_KEY, fromHvacStandards.reducer, {
      initialState: fromHvacStandards.initialState
    }),
    EffectsModule.forFeature([HvacStandardsEffects])
  ]
})
export class SharedHvacStandardsDataAccessModule {
  static forRoot(config: HvacStandardsConfig): ModuleWithProviders<SharedHvacStandardsDataAccessModule> {
    return {
      ngModule: SharedHvacStandardsDataAccessModule,
      providers: [{ provide: HvacStandardsConfig, useValue: config }]
    };
  }
}
