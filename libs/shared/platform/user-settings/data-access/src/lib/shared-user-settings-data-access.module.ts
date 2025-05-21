import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { SharedSettingsEffects as SharedUserSettingsEffects } from './+state/user-settings.effects';
import { SharedUserSettingsFacade } from './+state/user-settings.facade';
import * as fromSharedSettingsDataAccess from './+state/user-settings.reducer';
import { UserSettingsApiService } from './api-services/user-settings-api.service';
import { UserSettingsConfig } from './config/user-settings.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromSharedSettingsDataAccess.USER_SETTINGS_FEATURE_KEY,
      fromSharedSettingsDataAccess.reducer
    ),
    EffectsModule.forFeature([SharedUserSettingsEffects]),
  ],
  providers: [SharedUserSettingsFacade, { provide: UserSettingsApi, useExisting: UserSettingsApiService }],
})
export class SharedUserSettingsDataAccessModule {
  static forRoot(config: UserSettingsConfig): ModuleWithProviders<SharedUserSettingsDataAccessModule> {
    return {
      ngModule: SharedUserSettingsDataAccessModule,
      providers: [{ provide: UserSettingsConfig, useValue: config }],
    };
  }
}
