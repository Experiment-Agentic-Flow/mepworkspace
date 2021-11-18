import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { userSettingsQuery} from './user-settings.selectors';
import * as sharedSettingsActions from './user-settings.actions';
import { SettingsPartialState } from './user-settings.reducer';
import { UserAppData } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class SharedUserSettingsFacade {
  constructor(private store: Store<SettingsPartialState>) {}

  userSettings$ = this.store.select(userSettingsQuery.getUserSettings);
  IsUserSettingsLoaded$ = this.store.select(userSettingsQuery.getIsUserSettingsLoaded);
  canvasSettings$ = this.store.select(userSettingsQuery.getCanvasSettings);
  polarSettings$ = this.store.select(userSettingsQuery.getPolarSettings);
  performanceSettings$ = this.store.select(userSettingsQuery.getPerformanceSettings);

  loadUserSettings() {
    this.store.dispatch(sharedSettingsActions.LoadUserSettings());
  }

  saveUserSettings(data: UserAppData) {
    this.store.dispatch(sharedSettingsActions.SaveUserSettings({payload: data}));
  }
}
