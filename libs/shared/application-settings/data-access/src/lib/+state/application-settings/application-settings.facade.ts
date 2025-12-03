import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ApplicationSettings, CompanyDetails } from '@hcworkspace/shared/application-settings/model';
import { Store } from '@ngrx/store';
import * as ApplicationSettingsActions from './application-settings.actions';
import { ApplicationSettingsPartialState } from './application-settings.reducer';
import { applicationSettingsQuery } from './application-settings.selectors';

@Injectable()
export class ApplicationSettingsFacade {
  applicationSettings$ = this.store.select(applicationSettingsQuery.getApplicationSettings);
  applicationSettings = this.store.selectSignal(applicationSettingsQuery.getApplicationSettings);
  regionSettings$ = this.store.select(applicationSettingsQuery.getRegionSettings);
  isApplicationSettingsPending$ = this.store.select(applicationSettingsQuery.getApplicationSettingsPending);

  companyDetails = this.store.selectSignal(applicationSettingsQuery.getCompanyDetails);
  isCompanyDetailsLoaded = this.store.selectSignal(applicationSettingsQuery.getIsCompanyDetailsLoaded);

  region$ = this.store.select(applicationSettingsQuery.getRegion);
  region = toSignal(this.region$);

  isValidRegion$ = this.store.select(applicationSettingsQuery.getIsValidRegion);

  loadApplicationSettings() {
    this.store.dispatch(ApplicationSettingsActions.loadApplicationSettings());
  }

  buildApplicationSettingsByRegion(applicationSettings: ApplicationSettings) {
    this.store.dispatch(ApplicationSettingsActions.buildApplicationSettings({ applicationSettings }));
  }

  saveCompanyDetails(companyDetails: CompanyDetails) {
    this.store.dispatch(ApplicationSettingsActions.saveCompanyDetails({ companyDetails }));
  }

  companyDetailsError = this.store.selectSignal(applicationSettingsQuery.getCompanyDetailsError);

  loadCompanyDetails(customerId: string) {
    this.store.dispatch(ApplicationSettingsActions.loadCompanyDetails({ customerId }));
  }

  constructor(private store: Store<ApplicationSettingsPartialState>) {}
}
