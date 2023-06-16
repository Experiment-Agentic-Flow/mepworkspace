import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { SharedPlatformProjectsDataAccessModule } from '@hcworkspace/shared/platform/projects/data-access';
import { SharedPlatformProjectsModelModule } from '@hcworkspace/shared/platform/projects/model';
import * as fromHvacStandards from './+state/hvac-standards.reducer';
import { EffectsModule } from '@ngrx/effects';
import { HvacStandardsEffects } from './+state/hvac-standards.effects';
import { HvacStandardsConfig } from './config/hvac-standards.config';

@NgModule({
  imports: [
    CommonModule,
    SharedPlatformProjectsModelModule,
    SharedPlatformProjectsDataAccessModule,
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
