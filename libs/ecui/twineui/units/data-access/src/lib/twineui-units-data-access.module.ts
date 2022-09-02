import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UnitConfig } from './config/unit.config';
import { UnitsEffects } from './+state/units.effects';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { initialStateUnits, unitsReducer, UNITS_FEATURE_KEY } from './+state/units.reducer';
import { UnitsFacade } from './+state/units.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(UNITS_FEATURE_KEY, unitsReducer, { initialState: initialStateUnits }),
    EffectsModule.forFeature([UnitsEffects])
  ],
  providers: [UnitsFacade]
})
export class TwineuiUnitsDataAccessModule {
  static forRoot(config: UnitConfig): ModuleWithProviders<TwineuiUnitsDataAccessModule> {
    return {
      ngModule: TwineuiUnitsDataAccessModule,
      providers: [{ provide: UnitConfig, useValue: config }]
    };
  }
}
