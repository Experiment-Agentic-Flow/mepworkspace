import { Signal } from '@angular/core';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';

/**
 * `ApplicationSettingsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class ApplicationSettingsApi {
  /**
   * The region of the current company.
   */
  abstract region: Signal<Region>;

  abstract getCurrencyBasedOnRegion(): Currency;
}
