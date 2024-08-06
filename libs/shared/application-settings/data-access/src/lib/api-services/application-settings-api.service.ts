import { Injectable } from '@angular/core';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ApplicationSettingsFacade } from '../+state/application-settings/application-settings.facade';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import * as ApplicationSettingsActions from '../+state/application-settings/application-settings.actions';
import { ApplicationSettingsPartialState } from '../+state/application-settings/application-settings.reducer';
import { Store } from '@ngrx/store';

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

  constructor(
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private store: Store<ApplicationSettingsPartialState>) { }

  saveApplicationSettings(settings: ApplicationSettings) {
    this.store.dispatch(ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: settings }));
  }
}
