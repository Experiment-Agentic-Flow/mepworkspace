import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { SharedPlatformProjectsModelModule } from '@hcworkspace/shared/platform/projects/model';
import { SharedPlatformProjectsDataAccessModule, PROJECTS_FEATURE_KEY, initialState as projectsInitialState, reducer as projectsReducer } from '@hcworkspace/shared/platform/projects/data-access';
import * as fromHvacStandards from './+state/hvac-standards.reducer';
import { EffectsModule } from '@ngrx/effects';
import { HvacStandardsEffects } from './+state/hvac-standards.effects';
import { HvacStandardsConfig } from './config/hvac-standards.config';
import { ShopGuard } from './guards/shop.guard';
import { ProjectIdGuard } from './guards/project-id.guard';

@NgModule({
  imports: [
    CommonModule,
    SharedPlatformProjectsModelModule,
    SharedPlatformProjectsDataAccessModule,
    StoreModule.forFeature(fromHvacStandards.HVAC_STANDARDS_FEATURE_KEY, fromHvacStandards.reducer, {
      initialState: fromHvacStandards.initialState
    }),
    StoreModule.forFeature(PROJECTS_FEATURE_KEY, projectsReducer, { initialState: projectsInitialState }),
    EffectsModule.forFeature([HvacStandardsEffects])
  ]
})
export class SharedHvacStandardsDataAccessModule {
  static forRoot(config: HvacStandardsConfig): ModuleWithProviders<SharedHvacStandardsDataAccessModule> {
    return {
      ngModule: SharedHvacStandardsDataAccessModule,
      providers: [{ provide: HvacStandardsConfig, useValue: config }, ProjectIdGuard, ShopGuard]
    };
  }
}
