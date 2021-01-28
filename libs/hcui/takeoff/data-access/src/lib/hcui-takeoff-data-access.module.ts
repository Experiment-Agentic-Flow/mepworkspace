import { TakeoffConfig } from './config/takeoff.config';
import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { takeoffReducer } from './+state/takeoff.reducer';
import { initialTakeoffState } from '@hcworkspace/data-models/estimate-models';
import { EffectsModule } from '@ngrx/effects';
import { TakeoffEffects } from './+state/takeoff.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature('takeoff', takeoffReducer, { initialState: initialTakeoffState }),
    EffectsModule.forFeature([TakeoffEffects])
  ]
})
export class HcuiTakeoffDataAccessModule {
  static forRoot(config: TakeoffConfig): ModuleWithProviders<HcuiTakeoffDataAccessModule> {
    return {
      ngModule: HcuiTakeoffDataAccessModule,
      providers: [{ provide: TakeoffConfig, useValue: config }]
    };
  }
}
