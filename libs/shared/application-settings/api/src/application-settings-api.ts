import { Signal } from '@angular/core';
import { ApplicationSettings, Region } from '@hcworkspace/shared/application-settings/model';

/**
 * `ApplicationSettingsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class ApplicationSettingsApi {
  /**
   * The region of the current company.
   */
  abstract readonly region: Signal<Region>;
  abstract saveApplicationSettings(settings: ApplicationSettings);
}
