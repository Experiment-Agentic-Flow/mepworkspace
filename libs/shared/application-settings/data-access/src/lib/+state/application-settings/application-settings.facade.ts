import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ApplicationSettingsPartialState } from './application-settings.reducer';
import * as ApplicationSettingsActions from './application-settings.actions';
import { ApplicationSettings, MeasurementUnits } from '@hcworkspace/shared/application-settings/model';
import { applicationSettingsQuery } from './application-settings.selectors';

@Injectable()
export class ApplicationSettingsFacade {
  applicationSettings$ = this.store.select(applicationSettingsQuery.getApplicationSettings);
  regionSettings$ = this.store.select(applicationSettingsQuery.getRegionSettings);
  isApplicationSettingsPending$ = this.store.select(applicationSettingsQuery.getApplicationSettingsPending);
  region$ = this.store.select(applicationSettingsQuery.getRegion);
  isValidRegion$ = this.store.select(applicationSettingsQuery.getIsValidRegion);
  industry$ = this.store.select(applicationSettingsQuery.getIndustry);
  selectedIndustries$ = this.store.select(applicationSettingsQuery.getSelectedIndustries);

  loadApplicationSettings() {
    this.store.dispatch(ApplicationSettingsActions.loadApplicationSettings());
  }

  buildApplicationSettingsByRegion(applicationSettings: ApplicationSettings) {
    this.store.dispatch(
      ApplicationSettingsActions.buildApplicationSettings({ applicationSettings: applicationSettings })
    );
  }

  setDefaultMeasurementUnits(measurementUnits: MeasurementUnits) {
    this.store.dispatch(ApplicationSettingsActions.setDefaultMeasurementUnits({ measurementUnits: measurementUnits }));
  }

  constructor(private store: Store<ApplicationSettingsPartialState>) {}
}
