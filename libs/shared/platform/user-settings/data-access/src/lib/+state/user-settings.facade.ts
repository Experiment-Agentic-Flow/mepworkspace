import { Injectable } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import * as sharedSettingsActions from './user-settings.actions';
import { SettingsPartialState } from './user-settings.reducer';
import { userSettingsQuery } from './user-settings.selectors';

@Injectable()
export class SharedUserSettingsFacade {
  constructor(private store: Store<SettingsPartialState>) {}

  userSettings = this.store.selectSignal(userSettingsQuery.getUserSettings);
  userSettings$ = toObservable(this.userSettings);

  IsUserSettingsLoaded$ = this.store.select(userSettingsQuery.getIsUserSettingsLoaded);

  loadUserSettings() {
    this.store.dispatch(sharedSettingsActions.LoadUserSettings());
  }

  saveUserSettings(data: Record<string, any>) {
    this.store.dispatch(sharedSettingsActions.SaveUserSettings({ payload: data }));
  }

  updateUserSettings(
    propertyKey: string,
    propertyValue: any,
    toastTranslationKeys?: { success?: string; error?: string }
  ) {
    console.log('UpdateUserSettings called', propertyKey, propertyValue, toastTranslationKeys);
    this.store.dispatch(sharedSettingsActions.UpdateUserSettings({ propertyKey, propertyValue, toastTranslationKeys }));
  }
}
