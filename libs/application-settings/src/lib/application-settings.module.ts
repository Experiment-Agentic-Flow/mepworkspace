import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as fromAppSettings from './+state/application-settings.reducer';
import { StoreModule } from '@ngrx/store';
import { ApplicationSettingsFacade } from './+state/application-settings.facade';
import { EffectsModule } from '@ngrx/effects';
import { ApplicationSettingsEffects } from './+state/application-settings.effects';
import { DataPersistence } from '@nrwl/angular';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromAppSettings.APPLICATION_SETTINGS_FEATURE_KEY,
      fromAppSettings.applicationSettingsReducer,
      {
        initialState: fromAppSettings.initialStateAppSettings
      }
    ),
    EffectsModule.forFeature([ApplicationSettingsEffects]),
    EffectsModule.forRoot([DataPersistence])
  ],
  providers: [ApplicationSettingsFacade]
})
export class ApplicationSettingsModule {}
