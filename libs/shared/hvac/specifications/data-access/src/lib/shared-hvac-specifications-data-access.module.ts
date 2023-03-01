import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import * as fromHvacSpecifications from './+state/hvac-specifications.reducer';
import { EffectsModule } from '@ngrx/effects';
import { HvacSpecificationsEffects } from './+state/hvac-specifications.effects';
import { HvacSpecificationsConfig } from './config/hvac-specifications.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromHvacSpecifications.HVAC_SPECIFICATIONS_FEATURE_KEY, fromHvacSpecifications.reducer, {
      initialState: fromHvacSpecifications.initialState
    }),
    EffectsModule.forFeature([HvacSpecificationsEffects])
  ]
})
export class SharedHvacSpecificationsDataAccessModule {
  static forRoot(config: HvacSpecificationsConfig): ModuleWithProviders<SharedHvacSpecificationsDataAccessModule> {
    return {
      ngModule: SharedHvacSpecificationsDataAccessModule,
      providers: [{ provide: HvacSpecificationsConfig, useValue: config }]
    };
  }
}
