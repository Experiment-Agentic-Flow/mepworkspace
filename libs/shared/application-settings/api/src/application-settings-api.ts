import { Signal } from '@angular/core';
import { ApplicationSettings, CompanyDetails, Region } from '@hcworkspace/shared/application-settings/model';
import { Observable } from 'rxjs';

/**
 * `ApplicationSettingsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class ApplicationSettingsApi {
  /**
   * The region of the current company.
   */
  abstract readonly region: Signal<Region>;
  /**
   * Return the application settings.
   */
  abstract readonly applicationSettings$: Observable<ApplicationSettings>;
  /**
   * Return the application settings as signal.
   */
  abstract readonly applicationSettings: Signal<ApplicationSettings>;

  abstract readonly companyDetails: Signal<CompanyDetails>;

  abstract readonly isCompanyDetailsLoaded: Signal<boolean>;

  abstract saveCompanyDetails(companyDetails): void;

  abstract readonly companyDetailsError: Signal<any>;

  abstract readonly countryCode$: Observable<string>;

  abstract loadCompanyDetails(customerId: string): void;
}
