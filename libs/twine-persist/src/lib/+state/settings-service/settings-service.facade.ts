import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { SettingsServicePartialState } from './settings-service.reducer';
import { settingsServiceQuery } from './settings-service.selectors';
import { LoadUserAppSettings, SaveUserAppSettings } from './settings-service.actions';
import { UserAppDataViewModel, EstimateTakeOffItemsPickWindow } from '../../settings-service/models/user-app-data-model';

@Injectable({
  providedIn: 'root'
})

export class SettingsServiceFacade {
  userAppData$ = this.store.pipe(select(settingsServiceQuery.getUserAppData));
  userAppDataLoaded$ = this.store.pipe(select(settingsServiceQuery.getUserAppDataLoaded));

  constructor(private store: Store<SettingsServicePartialState>) { }

  loadAll() {
    this.store.dispatch(new LoadUserAppSettings());
  }

  saveUserAppSettings(data: UserAppDataViewModel) {
    this.store.dispatch(new SaveUserAppSettings(data));
  }

  saveEstimateTakeOffItemsPickWindow(data: EstimateTakeOffItemsPickWindow) {
    this.userAppData$.subscribe(userAppData => {
      if (!userAppData.value) {
        userAppData.value = { estimateTakeoffItemsPickWindow: undefined, settings: {} };
      }

      userAppData.value.estimateTakeoffItemsPickWindow = data;
      this.saveUserAppSettings(userAppData);
    })
  }

  setUserSetting(section: string, key: string, value: any) {
    this.userAppData$.subscribe(userAppData => {
      if (!userAppData.value) {
        userAppData.value = { estimateTakeoffItemsPickWindow: undefined, settings: {} };
      }

      if (!userAppData.value.settings[section])
        userAppData.value.settings[section] = {};

      userAppData.value.settings[section][key] = value;

      this.saveUserAppSettings(userAppData);
    })
  }

  getUserSetting(section: string, key: string) : any {
    let returnValue = null;

    if (!section || ! key)
      return null;

    this.userAppData$.subscribe(userAppData => {
      if (!userAppData.value || !userAppData.value.settings) {
        returnValue = undefined;
      }
      else {
        if (!userAppData.value.settings[section])
          returnValue = undefined;
        else
          returnValue = userAppData.value.settings[section][key];
      }
    });

    return returnValue;
    }
}
