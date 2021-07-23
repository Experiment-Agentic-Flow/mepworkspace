import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromSharedSettingsDataAccess from './+state/user-settings.reducer';
import { SharedSettingsEffects as SharedUserSettingsEffects } from './+state/user-settings.effects';
import { SharedUserSettingsFacade as SharedUserSettingsFacade } from './+state/user-settings.facade';
import { UserSettingsConfig } from './config/user-settings.config';
import { UserSettingsConfigService } from './config/user-settings-config.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromSharedSettingsDataAccess.SHARED_USER_SETTINGS_FEATURE_KEY,
      fromSharedSettingsDataAccess.reducer
    ),
    EffectsModule.forFeature([SharedUserSettingsEffects]),
  ],
  providers: [SharedUserSettingsFacade],
})
export class SharedUserSettingsDataAccessModule {
  static forRoot(config: UserSettingsConfig): ModuleWithProviders<SharedUserSettingsDataAccessModule> {
    return {
      ngModule: SharedUserSettingsDataAccessModule,
      providers: [{ provide: UserSettingsConfigService, useValue: config }]
    };
  }
}
