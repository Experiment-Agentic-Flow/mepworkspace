import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { Store } from '@ngrx/store';
import * as ApplicationSettingsActions from './application-settings.actions';
import { ApplicationSettingsPartialState } from './application-settings.reducer';
import { applicationSettingsQuery } from './application-settings.selectors';

@Injectable()
export class ApplicationSettingsFacade {
  applicationSettings$ = this.store.select(applicationSettingsQuery.getApplicationSettings);
  regionSettings$ = this.store.select(applicationSettingsQuery.getRegionSettings);
  isApplicationSettingsPending$ = this.store.select(applicationSettingsQuery.getApplicationSettingsPending);

  region$ = this.store.select(applicationSettingsQuery.getRegion);
  region = toSignal(this.region$);

  isValidRegion$ = this.store.select(applicationSettingsQuery.getIsValidRegion);
  industry$ = this.store.select(applicationSettingsQuery.getIndustry);
  selectedIndustries$ = this.store.select(applicationSettingsQuery.getSelectedIndustries);

  loadApplicationSettings() {
    this.store.dispatch(ApplicationSettingsActions.loadApplicationSettings());
  }

  buildApplicationSettingsByRegion(applicationSettings: ApplicationSettings) {
    this.store.dispatch(ApplicationSettingsActions.buildApplicationSettings({ applicationSettings }));
  }

  constructor(private store: Store<ApplicationSettingsPartialState>) {}
}
