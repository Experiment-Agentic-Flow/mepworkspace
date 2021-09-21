import { Injectable } from '@angular/core';
import { Store, select } from '@ngrx/store';
import { ApplicationSettingsPartialState } from './application-settings.reducer';
import { applicationSettingsQuery } from './application-settings.selector';
import { CompanySettings, MeasurementUnits } from '@hcworkspace/data-models/estimate-models';
import {
  LoadCompanySettings,
  BuildCompanySettings,
  SetDefaultMeasurementUnits
} from './application-settings.actions';

@Injectable({
  providedIn: 'root'
})
export class ApplicationSettingsFacade {
  constructor(private store: Store<ApplicationSettingsPartialState>) {}

  companySettings$ = this.store.select(applicationSettingsQuery.getCompanySettings);
  regionSettings$ = this.store.select(applicationSettingsQuery.getRegionSettings);
  isCompanySettingsPending$ = this.store.select(applicationSettingsQuery.getCompanySettingsPending);
  region$ = this.store.select(applicationSettingsQuery.getRegion);
  isValidRegion$ = this.store.select(applicationSettingsQuery.getIsValidRegion);
  industry$ = this.store.select(applicationSettingsQuery.getIndustry);
  companyIndustry$ = this.store.pipe(select(applicationSettingsQuery.getIndustry));

  loadCompanySettings() {
    this.store.dispatch(new LoadCompanySettings());
  }

  buildCompanySettingsByRegion(companySettings: CompanySettings) {
    this.store.dispatch(new BuildCompanySettings(companySettings));
  }

  setDefaultMeasurementUnits(measurementUnits: MeasurementUnits){
    this.store.dispatch(new SetDefaultMeasurementUnits(measurementUnits));
  }

}
