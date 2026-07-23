import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UnitConfig } from './config/unit.config';
import { UnitsEffects } from './+state/units.effects';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { initialStateUnits, UNITS_FEATURE_KEY } from './+state/units-state.interface';
import { unitsReducer } from './+state/units.reducer';
import { UnitsFacade } from './+state/units.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(UNITS_FEATURE_KEY, unitsReducer, { initialState: initialStateUnits }),
    EffectsModule.forFeature([UnitsEffects]),
  ],
  providers: [UnitsFacade],
})
export class SharedUnitsDataAccessModule {
  static forRoot(config: UnitConfig): ModuleWithProviders<SharedUnitsDataAccessModule> {
    return {
      ngModule: SharedUnitsDataAccessModule,
      providers: [{ provide: UnitConfig, useValue: config }],
    };
  }
}
