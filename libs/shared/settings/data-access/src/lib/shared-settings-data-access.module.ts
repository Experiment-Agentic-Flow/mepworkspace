import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromSharedSettingsDataAccess from './+state/user-settings/shared-settings-data-access.reducer';
import { SharedSettingsDataAccessEffects } from './+state/user-settings/shared-settings-data-access.effects';
import { SharedSettingsDataAccessFacade } from './+state/user-settings/shared-settings-data-access.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromSharedSettingsDataAccess.SHAREDSETTINGSDATAACCESS_FEATURE_KEY,
      fromSharedSettingsDataAccess.reducer
    ),
    EffectsModule.forFeature([SharedSettingsDataAccessEffects]),
  ],
  providers: [SharedSettingsDataAccessFacade],
})
export class SharedSettingsDataAccessModule {}
