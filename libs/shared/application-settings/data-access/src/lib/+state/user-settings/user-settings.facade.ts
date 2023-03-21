import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as UserSettingsActions from './user-settings.actions';
import { UserSettingsPartialState } from './user-settings.reducer';
import { userSettingsQuery } from './user-settings.selectors';

@Injectable()
export class UserSettingsFacade {
  userSettings$ = this.store.select(userSettingsQuery.getUserSettings);
  isUserSettingsPending$ = this.store.select(userSettingsQuery.getUserSettingsPending);

  loadUserSettings() {
    this.store.dispatch(UserSettingsActions.loadUserSettings());
  }

  constructor(private store: Store<UserSettingsPartialState>) {}
}
