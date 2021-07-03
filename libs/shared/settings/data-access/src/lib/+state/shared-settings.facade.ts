import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { sharedSettingsQuery} from './shared-settings.selectors';
import * as sharedSettingsActions from './shared-settings.actions';
import { SharedSettingsPartialState } from './shared-settings.reducer';
import { UserAppData } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class SharedSettingsFacade {
  constructor(private store: Store<SharedSettingsPartialState>) {}

  userAppData$ = this.store.select(sharedSettingsQuery.getUserAppData);
  userAppDataLoaded$ = this.store.select(sharedSettingsQuery.getUserAppDataLoaded);
  canvasSettings$ = this.store.select(sharedSettingsQuery.getCanvasSettings);
  polarSettings$ = this.store.select(sharedSettingsQuery.getPolarSettings);

  loadUserAppSettings() {
    this.store.dispatch(sharedSettingsActions.LoadUserAppSettings());
  }

  saveUserAppSettings(data: UserAppData) {
    this.store.dispatch(sharedSettingsActions.SaveUserAppSettings({payload: data}));
  }
}
