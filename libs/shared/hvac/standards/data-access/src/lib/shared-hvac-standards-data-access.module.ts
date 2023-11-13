import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { SharedPlatformProjectsModelModule } from './../../../../../platform/projects/model/src/index';
import * as fromHvacStandards from './+state/hvac-standards.reducer';
import { EffectsModule } from '@ngrx/effects';
import { HvacStandardsEffects } from './+state/hvac-standards.effects';
import { HvacStandardsConfig } from './config/hvac-standards.config';
import {
  PROJECTS_FEATURE_KEY,
  SharedPlatformProjectsDataAccessModule,
  initialState,
  reducer,
} from  './../../../../../platform/projects/data-access/src/index';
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
    StoreModule.forFeature(PROJECTS_FEATURE_KEY, reducer, { initialState: initialState }),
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
