import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

// import * as fromApplicationSettings from './+state/application-settings/application-settings.reducer';
// import { ApplicationSettingsEffects } from './+state/application-settings/application-settings.effects';
// import { ApplicationSettingsFacade } from './+state/application-settings/application-settings.facade';

@NgModule({
  imports: [
    CommonModule,
    // StoreModule.forFeature(fromApplicationSettings.APPLICATION_SETTINGS_FEATURE_KEY, fromApplicationSettings.reducer),
    // EffectsModule.forFeature([ApplicationSettingsEffects]),
  ],
  //providers: [ApplicationSettingsFacade],
})
export class SharedApplicationSettingsDataAccessModule {}
