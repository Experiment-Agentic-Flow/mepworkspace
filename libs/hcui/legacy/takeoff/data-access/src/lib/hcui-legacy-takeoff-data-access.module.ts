import { TakeoffConfig } from './config/takeoff.config';
import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { initialTakeoffState, takeoffReducer } from './+state/takeoff.reducer';
import { EffectsModule } from '@ngrx/effects';
import { TakeoffEffects } from './+state/takeoff.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature('takeoff', takeoffReducer, { initialState: initialTakeoffState }),
    EffectsModule.forFeature([TakeoffEffects]),
  ],
})
export class HcuiLegacyTakeoffDataAccessModule {
  static forRoot(config: TakeoffConfig): ModuleWithProviders<HcuiLegacyTakeoffDataAccessModule> {
    return {
      ngModule: HcuiLegacyTakeoffDataAccessModule,
      providers: [{ provide: TakeoffConfig, useValue: config }],
    };
  }
}
