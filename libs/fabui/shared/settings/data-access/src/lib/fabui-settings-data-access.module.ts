import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SettingsEffects } from './+state/settings.effects';
import { SettingsFacade } from './+state/settings.facade';
import * as fromSettings from './+state/settings.reducer';
import { SettingsDataAccessConfig } from './config/settings.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromSettings.SETTINGS_FEATURE_KEY, fromSettings.settingsReducer),
    EffectsModule.forFeature([SettingsEffects]),
    BrowserModule,
    HttpClientModule,
  ],
  providers: [SettingsFacade],
})
export class FabuiSettingsDataAccessModule {
  static forRoot(config: SettingsDataAccessConfig): ModuleWithProviders<FabuiSettingsDataAccessModule> {
    return {
      ngModule: FabuiSettingsDataAccessModule,
      providers: [{ provide: SettingsDataAccessConfig, useValue: config }],
    };
  }
}
