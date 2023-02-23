import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AutoFittingsConfig } from './config/auto-fittings.config';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromAutomaticFittings from './+state/automatic-fittings.reducer';
import { AutomaticFittingsEffects } from './+state/automatic-fittings.effects';
import { AutomaticFittingsFacade } from './+state/automatic-fittings.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromAutomaticFittings.AUTOMATIC_FITTINGS_FEATURE_KEY, fromAutomaticFittings.reducer),
    EffectsModule.forFeature([AutomaticFittingsEffects]),
  ],
  providers: [AutomaticFittingsFacade],
})
export class HcuiAutomaticFittingsDataAccessModule {
  static forRoot(config: AutoFittingsConfig): ModuleWithProviders<HcuiAutomaticFittingsDataAccessModule> {
    return {
      ngModule: HcuiAutomaticFittingsDataAccessModule,
      providers: [{ provide: AutoFittingsConfig, useValue: config }],
    };
  }
}
