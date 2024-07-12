import { Injectable } from '@angular/core';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ApplicationSettingsFacade } from '../+state/application-settings/application-settings.facade';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { getCurrencySymbol } from '@angular/common';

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

  getCurrencyBasedOnRegion(): string {
    const currency = this.region() === 'UK' ? Currency.GBP : Currency.USD;

    return getCurrencySymbol(currency.toString(), 'narrow');
  }

  constructor(private applicationSettingsFacade: ApplicationSettingsFacade) { }
}
