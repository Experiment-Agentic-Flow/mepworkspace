import { Injectable } from '@angular/core';
import { Store, select } from '@ngrx/store';
import { ApplicationSettingsPartialState } from './application-settings.reducer';
import { applicationSettingsQuery } from './application-settings.selector';
import { take } from 'rxjs/operators';
import { CompanySettings, UserData } from '@hcworkspace/data-models/estimate-models';
import {
  LoadCompanySettings,
  BuildCompanySettings,
  ClearCompanySettings,
  SaveUserAppSettings,
  LoadUserAppSettings,
  AddCompanySettings
} from './application-settings.actions';

@Injectable({
  providedIn: 'root'
})
export class ApplicationSettingsFacade {
  constructor(private store: Store<ApplicationSettingsPartialState>) {}

  companySettings$ = this.store.select(applicationSettingsQuery.getCompanySettings);
  isCompanySettingsPending$ = this.store.select(applicationSettingsQuery.getCompanySettingsPending);
  region$ = this.store.select(applicationSettingsQuery.getRegion);
  validRegion$ = this.store.select(applicationSettingsQuery.getIsValidRegion);
  userAppData$ = this.store.pipe(select(applicationSettingsQuery.getUserAppData));
  userAppDataLoaded$ = this.store.pipe(select(applicationSettingsQuery.getUserAppDataLoaded));

  loadCompanySettings() {
    this.store.dispatch(new LoadCompanySettings());
  }

  updateCompanySettings(companySettings: CompanySettings) {
    this.store.dispatch(new AddCompanySettings(companySettings));
  }

  buildCompanySettingsByRegion(companySettings: CompanySettings) {
    this.store.dispatch(new BuildCompanySettings(companySettings));
  }

  clearCompanySettings(customerId: string) {
    this.store.dispatch(new ClearCompanySettings(customerId));
  }

  loadUserAppSettings() {
    this.store.dispatch(new LoadUserAppSettings());
  }

  saveUserAppSettings(data: UserData) {
    this.store.dispatch(new SaveUserAppSettings(data));
  }
}
