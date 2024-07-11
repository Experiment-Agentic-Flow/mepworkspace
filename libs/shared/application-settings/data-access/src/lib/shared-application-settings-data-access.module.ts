import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { ApplicationSettingsEffects } from './+state/application-settings/application-settings.effects';
import { ApplicationSettingsFacade } from './+state/application-settings/application-settings.facade';
import * as fromApplicationSettings from './+state/application-settings/application-settings.reducer';
import { ApplicationSettingsApiService } from './api-services/application-settings-api.service';
import { ApplicationSettingsConfigService } from './config/application-settings-config.service';
import { ApplicationSettingsConfig } from './config/application-settings.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromApplicationSettings.APPLICATION_SETTINGS_FEATURE_KEY, fromApplicationSettings.reducer),
    EffectsModule.forFeature([ApplicationSettingsEffects]),
  ],
  providers: [
    ApplicationSettingsFacade,
    { provide: ApplicationSettingsApi, useExisting: ApplicationSettingsApiService },
  ],
})
export class SharedApplicationSettingsDataAccessModule {
  static forRoot(config: ApplicationSettingsConfig): ModuleWithProviders<SharedApplicationSettingsDataAccessModule> {
    return {
      ngModule: SharedApplicationSettingsDataAccessModule,
      providers: [{ provide: ApplicationSettingsConfigService, useValue: config }],
    };
  }
}
