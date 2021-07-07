import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {SharedDrawingsDataAccessModule} from '@hcworkspace/shared/drawings/data-access';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromSharedSettingsDataAccess from './+state/shared-settings.reducer';
import { SharedSettingsEffects } from './+state/shared-settings.effects';
import { SharedSettingsFacade } from './+state/shared-settings.facade';
import { ApplicationSettingsConfig, ApplicationSettingsConfigService } from '@hcworkspace/application-settings';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromSharedSettingsDataAccess.SHARED_SETTINGS_FEATURE_KEY,
      fromSharedSettingsDataAccess.reducer
    ),
    EffectsModule.forFeature([SharedSettingsEffects]),
    SharedDrawingsDataAccessModule
  ],
  providers: [SharedSettingsFacade],
})
export class SharedSettingsDataAccessModule {
  static forRoot(config: ApplicationSettingsConfig): ModuleWithProviders<SharedSettingsDataAccessModule> {
    return {
      ngModule: SharedSettingsDataAccessModule,
      providers: [{ provide: ApplicationSettingsConfigService, useValue: config }]
    };
  }
}
