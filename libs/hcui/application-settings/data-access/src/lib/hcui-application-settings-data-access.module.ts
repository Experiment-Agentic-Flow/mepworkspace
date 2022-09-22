import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';
import { APPLICATION_SETTINGS_FEATURE_KEY, hcuiInitialState,reducer } from './+state/application-settings.reducer';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { HcuiApplicationSettingsEffects } from './+state/application-settings.effects';


@NgModule({
  imports: [
    CommonModule,
    SharedApplicationSettingsDataAccessModule,
    StoreModule.forFeature(APPLICATION_SETTINGS_FEATURE_KEY, reducer, { initialState: hcuiInitialState }),
    EffectsModule.forFeature([HcuiApplicationSettingsEffects]),
  ],
  exports: [SharedApplicationSettingsDataAccessModule],
})
export class HcuiApplicationSettingsDataAccessModule {}


