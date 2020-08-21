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
  regionSettings$ = this.store.select(applicationSettingsQuery.getRegionSettings);
  isCompanySettingsPending$ = this.store.select(applicationSettingsQuery.getCompanySettingsPending);
  region$ = this.store.select(applicationSettingsQuery.getRegion);
  userAppData$ = this.store.pipe(select(applicationSettingsQuery.getUserAppData));
  userAppDataLoaded$ = this.store.pipe(select(applicationSettingsQuery.getUserAppDataLoaded));

  loadCompanySettings(accountId: string) {
    this.companySettings$.pipe(take(1)).subscribe(companySettings => {
      if (companySettings.region == null) {
        // load settings from service only when state value is null
        this.store.dispatch(new LoadCompanySettings(accountId));
      }
    });
  }

  saveCompanySettings(companySettings: CompanySettings) {
    this.store.dispatch(new AddCompanySettings(companySettings));
  }

  addCompanySettings(companySettings: CompanySettings) {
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
