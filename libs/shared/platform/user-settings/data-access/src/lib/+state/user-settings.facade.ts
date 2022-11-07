import { Injectable } from '@angular/core';
import { UserSettingsData } from '@hcworkspace/shared/platform/user-settings-model';
import { Store } from '@ngrx/store';
import * as sharedSettingsActions from './user-settings.actions';
import { SettingsPartialState } from './user-settings.reducer';
import { userSettingsQuery } from './user-settings.selectors';

@Injectable()
export class SharedUserSettingsFacade {
  constructor(private store: Store<SettingsPartialState>) { }

  userSettings$ = this.store.select(userSettingsQuery.getUserSettings);
  IsUserSettingsLoaded$ = this.store.select(userSettingsQuery.getIsUserSettingsLoaded);

  loadUserSettings() {
    this.store.dispatch(sharedSettingsActions.LoadUserSettings());
  }

  saveUserSettings(data: UserSettingsData) {
    this.store.dispatch(sharedSettingsActions.SaveUserSettings({ payload: data }));
  }

  updateUserSettings(propertyPath: string, payload: any) {
    this.store.dispatch(sharedSettingsActions.UpdateUserSettings({ propertyPath, payload }));
  }
}
