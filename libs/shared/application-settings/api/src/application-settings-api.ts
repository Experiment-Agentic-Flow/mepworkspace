import { Signal } from '@angular/core';
import { ApplicationSettings, Region } from '@hcworkspace/shared/application-settings/model';
import { Observable } from 'rxjs';

/**
 * `ApplicationSettingsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class ApplicationSettingsApi {
  /**
   * The region of the current company.
   */
  abstract readonly region: Signal<Region>;
  abstract readonly region$: Observable<Region>;
  /**
   * Return the application settings.
   */
  abstract readonly applicationSettings$: Observable<ApplicationSettings>;

  /**
   * Return the application settings as signal.
   */
  abstract readonly applicationSettings: Signal<ApplicationSettings>
}
