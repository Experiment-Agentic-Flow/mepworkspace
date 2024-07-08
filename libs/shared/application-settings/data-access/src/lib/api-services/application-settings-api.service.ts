import { Injectable } from "@angular/core";
import { ApplicationSettingsApi } from "@hcworkspace/shared/application-settings/api"
import { Region } from '@hcworkspace/shared/application-settings/model';
import { Store } from "@ngrx/store";
import { Observable } from "rxjs";
import { applicationSettingsQuery } from "../+state/application-settings/application-settings.selectors";
/**
 * `ApplicationSettingsApiService`
 * Implements the ApplicationSettingsApi interface that provides access to application settings related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the ApplicationSettingsApi. It is not intended to be used directly.
 * Consumers should instead inject the ApplicationSettingsApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsApiService implements ApplicationSettingsApi {
  region$: Observable<Region>;

  constructor(store: Store) {
    this.region$ = store.select(applicationSettingsQuery.getRegion);
  }
}
