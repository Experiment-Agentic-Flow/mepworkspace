import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

import * as fromApplicationSettings from './+state/application-settings/application-settings.reducer';
import { ApplicationSettingsEffects } from './+state/application-settings/application-settings.effects';
import { ApplicationSettingsFacade } from './+state/application-settings/application-settings.facade';
import { ApplicationSettingsConfig } from './config/application-settings.config';
import { ApplicationSettingsConfigService } from './config/application-settings-config.service';
import { ApplicationSettingsApiService } from './api-services/application-settings-api.service';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromApplicationSettings.APPLICATION_SETTINGS_FEATURE_KEY, fromApplicationSettings.reducer),
    EffectsModule.forFeature([ApplicationSettingsEffects]),
  ],
  providers: [ApplicationSettingsFacade],
})
export class SharedApplicationSettingsDataAccessModule {

  static forRoot(config: ApplicationSettingsConfig): ModuleWithProviders<SharedApplicationSettingsDataAccessModule> {
    return {
      ngModule: SharedApplicationSettingsDataAccessModule,
      providers: [{ provide: ApplicationSettingsConfigService, useValue: config },
      { provide: ApplicationSettingsApi, useExisting: ApplicationSettingsApiService }
      ]
    };
  }
}
