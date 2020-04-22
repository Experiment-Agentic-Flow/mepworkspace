import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { SettingsServicePartialState } from './settings-service.reducer';
import { settingsServiceQuery } from './settings-service.selectors';
import { LoadUserAppSettings, SaveUserAppSettings } from './settings-service.actions';
import { UserAppDataViewModel, EstimateTakeOffItemsPickWindow } from '../../settings-service/models/user-app-data-model';

@Injectable()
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
        userAppData.value = { estimateTakeoffItemsPickWindow: undefined };
      }

      userAppData.value.estimateTakeoffItemsPickWindow = data;
      this.saveUserAppSettings(userAppData);
    })
  }
}
