import { Injectable } from '@angular/core';
import { MeasurementsApi } from '@hcworkspace/shared/estimating/measurements/api';
import { MeasurementsFacade } from '../+state/measurements.facade';

@Injectable({
  providedIn: 'root',
})
export class MeasurementsApiService implements MeasurementsApi {
  constructor(private measurementsFacade: MeasurementsFacade) {}

  isSummaryOpen = this.measurementsFacade.isSummaryOpen;

  setIsSummaryOpen(isOpen: boolean): void {
    this.measurementsFacade.setIsSummaryOpen(isOpen);
  }

  findInSummary(id: string): void {
    this.measurementsFacade.findInSummary(id);
  }
}
