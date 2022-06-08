import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { GRAPHICAL_TAKEOFF_FEATURE_KEY, reducer, initialState } from './+state/graphical-takeoff.reducer';
import { GraphicalTakeoffEffects } from './+state/graphical-takeoff.effects';
import { GraphicalTakeoffConfig } from './config/graphical-takeoff-config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(GRAPHICAL_TAKEOFF_FEATURE_KEY, reducer, {
      initialState: initialState,
    }),
    EffectsModule.forFeature([GraphicalTakeoffEffects]),
  ],
})
export class HcuiGraphicalTakeoffDataAccessModule {
  static forRoot(config: GraphicalTakeoffConfig): ModuleWithProviders<HcuiGraphicalTakeoffDataAccessModule> {
    return {
      ngModule: HcuiGraphicalTakeoffDataAccessModule,
      providers: [{ provide: GraphicalTakeoffConfig, useValue: config }],
    };
  }
}
