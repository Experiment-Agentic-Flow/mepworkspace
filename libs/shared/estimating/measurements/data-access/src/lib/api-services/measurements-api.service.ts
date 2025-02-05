import { Injectable } from '@angular/core';
import { MeasurementsApi } from '@hcworkspace/shared/estimating/measurements/api';
import { MeasurementsFacade } from '../+state/measurements.facade';

@Injectable({
  providedIn: 'root',
})
export class MeasurementsApiService implements MeasurementsApi {
  constructor(private measurementsFacade: MeasurementsFacade) {}

  isInAppMeasurementSummaryEnabled = this.measurementsFacade.isInAppMeasurementSummaryEnabled;

  toggleIsInAppMeasurementSummaryEnabled(isEnabled: boolean): void {
    this.measurementsFacade.toggleIsInAppMeasurementSummaryEnabled(isEnabled);
  }
}
