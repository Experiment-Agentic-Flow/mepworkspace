import { Injectable, inject } from '@angular/core';
import { MeasurementsApi } from '@hcworkspace/shared/estimating/measurements/api';
import { MeasurementsFacade } from '../+state/measurements.facade';
import { MeasurementService } from '../services/measurement.service';
import { Measurement } from '@hcworkspace/shared/estimating/measurements/model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MeasurementsApiService implements MeasurementsApi {
  private readonly measurementService = inject(MeasurementService);
  private readonly measurementsFacade = inject(MeasurementsFacade);

  isSummaryOpen = this.measurementsFacade.isSummaryOpen;
  isSummaryDownloadInProgress = this.measurementsFacade.isSummaryDownloadInProgress;

  setIsSummaryOpen(isOpen: boolean): void {
    this.measurementsFacade.setIsSummaryOpen(isOpen);
  }

  downloadSummary(): void {
    this.measurementsFacade.downloadSummary();
  }

  findInSummary(id: string): void {
    this.measurementsFacade.findInSummary(id);
  }

  getMeasurementsByEstimateId(estimateId: string): Observable<Measurement[]> {
    return this.measurementService.getMeasurementsByEstimateId(estimateId);
  }
}
