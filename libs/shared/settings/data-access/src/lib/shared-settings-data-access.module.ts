import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromSharedSettingsDataAccess from './+state/shared-settings.reducer';
import { SharedSettingsEffects } from './+state/shared-settings.effects';
import { SharedSettingsFacade } from './+state/shared-settings.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromSharedSettingsDataAccess.SHARED_SETTINGS_FEATURE_KEY,
      fromSharedSettingsDataAccess.reducer
    ),
    EffectsModule.forFeature([SharedSettingsEffects]),
  ],
  providers: [SharedSettingsFacade],
})
export class SharedSettingsDataAccessModule {}
