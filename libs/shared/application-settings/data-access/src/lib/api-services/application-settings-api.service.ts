import { ApplicationSettings, CompanyDetails, Region } from '@hcworkspace/shared/application-settings/model';
import { Injectable, Signal } from '@angular/core';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ApplicationSettingsFacade } from '../+state/application-settings/application-settings.facade';
import { map } from 'rxjs';

/**
 * `ApplicationSettingsApiService`
 * Implements the ApplicationSettingsApi interface that provides access to drawings related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the ApplicationSettingsApi. It is not intended to be used
 * directly. Consumers should instead inject the ApplicationSettingsApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsApiService implements ApplicationSettingsApi {
  region = this.applicationSettingsFacade.region;
  applicationSettings$ = this.applicationSettingsFacade.applicationSettings$;
  applicationSettings = this.applicationSettingsFacade.applicationSettings;
  companyDetails = this.applicationSettingsFacade.companyDetails;
  companyDetailsError = this.applicationSettingsFacade.companyDetailsError;
  isCompanyDetailsLoaded = this.applicationSettingsFacade.isCompanyDetailsLoaded;
  countryCode$ = this.applicationSettingsFacade.region$.pipe(
    map((region) => {
      if (!region) return '';
      return region === 'UK' ? 'GB' : region;
    }),
  );

  constructor(private applicationSettingsFacade: ApplicationSettingsFacade) {}
  saveCompanyDetails(companyDetails: CompanyDetails) {
    this.applicationSettingsFacade.saveCompanyDetails(companyDetails);
  }

  loadCompanyDetails(customerId: string) {
    return this.applicationSettingsFacade.loadCompanyDetails(customerId);
  }
}
