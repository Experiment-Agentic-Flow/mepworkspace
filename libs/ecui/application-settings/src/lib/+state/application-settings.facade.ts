import { Injectable } from '@angular/core';
import { Store, select } from '@ngrx/store';
import { ApplicationSettingsPartialState } from './application-settings.reducer';
import { applicationSettingsQuery } from './application-settings.selector';
import {
  SaveUserAppSettings,
  LoadUserAppSettings
} from './application-settings.actions';
import { UserData } from '../models/company-settings.model';

@Injectable({
  providedIn: 'root'
})
export class ApplicationSettingsFacade {
  constructor(private store: Store<ApplicationSettingsPartialState>) {}

  userAppData$ = this.store.pipe(select(applicationSettingsQuery.getUserAppData));
  userAppDataLoaded$ = this.store.pipe(select(applicationSettingsQuery.getUserAppDataLoaded));

  loadUserAppSettings() {
    this.store.dispatch(new LoadUserAppSettings());
  }

  saveUserAppSettings(data: UserData) {
    this.store.dispatch(new SaveUserAppSettings(data));
  }
}
