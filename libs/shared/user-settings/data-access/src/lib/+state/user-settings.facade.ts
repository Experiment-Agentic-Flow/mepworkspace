import { Injectable } from '@angular/core';
import { UserAppData } from '@hcworkspace/shared-estimating-canvas-user-settings-model';
import { Store } from '@ngrx/store';
import * as sharedSettingsActions from './user-settings.actions';
import { SettingsPartialState } from './user-settings.reducer';
import { userSettingsQuery } from './user-settings.selectors';

@Injectable()
export class SharedUserSettingsFacade {
  constructor(private store: Store<SettingsPartialState>) {}

  userSettings$ = this.store.select(userSettingsQuery.getUserSettings);
  IsUserSettingsLoaded$ = this.store.select(userSettingsQuery.getIsUserSettingsLoaded);
  // canvasSettings$ = this.store.select(userSettingsQuery.getCanvasSettings);
  // polarSettings$ = this.store.select(userSettingsQuery.getPolarSettings);
  // performanceSettings$ = this.store.select(userSettingsQuery.getPerformanceSettings);
  // renderSettings$ = this.store.select(userSettingsQuery.getRenderSettings);
  // keyboardShortcuts$ = this.store.select(userSettingsQuery.getKeyboardShortcuts);

  loadUserSettings() {
    this.store.dispatch(sharedSettingsActions.LoadUserSettings());
  }

  saveUserSettings(data: UserAppData) {
    this.store.dispatch(sharedSettingsActions.SaveUserSettings({ payload: data }));
  }
}
