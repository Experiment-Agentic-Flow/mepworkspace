import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { sharedSettingsQuery} from './shared-settings.selectors';
import * as sharedSettingsActions from './shared-settings.actions';
import { SharedSettingsPartialState } from './shared-settings.reducer';
import { UserSettings } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class SharedSettingsFacade {
  constructor(private store: Store<SharedSettingsPartialState>) {}

  isScalesLoading$ = this.store.select(sharedSettingsQuery.isScalesLoading);
  allScales$ = this.store.select(sharedSettingsQuery.allScales);
  allScaleCategories$ = this.store.select(sharedSettingsQuery.allScaleCategories);
  userAppData$ = this.store.select(sharedSettingsQuery.getUserAppData);
  userAppDataLoaded$ = this.store.select(sharedSettingsQuery.getUserAppDataLoaded);
  canvasSettings$ = this.store.select(sharedSettingsQuery.getCanvasSettings);
  polarSettings$ = this.store.select(sharedSettingsQuery.getPolarSettings);

  public loadScalesSettings() {
    this.store.dispatch(sharedSettingsActions.loadAllScales());
  }

  loadUserSettings() {
    this.store.dispatch(sharedSettingsActions.LoadUserSettings());
  }

  saveUserSettings(data: UserSettings) {
    this.store.dispatch(sharedSettingsActions.SaveUserSettings({payload: data}));
  }
}
