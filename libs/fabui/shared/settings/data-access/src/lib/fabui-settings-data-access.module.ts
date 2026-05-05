import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SettingsEffects } from './+state/settings.effects';
import * as fromSettings from './+state/settings.reducer';
import { SettingsDataAccessConfig } from './config/settings.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromSettings.SETTINGS_FEATURE_KEY, fromSettings.settingsReducer),
    EffectsModule.forFeature([SettingsEffects]),
  ],
})
export class FabuiSettingsDataAccessModule {
  static forRoot(config: SettingsDataAccessConfig): ModuleWithProviders<FabuiSettingsDataAccessModule> {
    return {
      ngModule: FabuiSettingsDataAccessModule,
      providers: [{ provide: SettingsDataAccessConfig, useValue: config }],
    };
  }
}
