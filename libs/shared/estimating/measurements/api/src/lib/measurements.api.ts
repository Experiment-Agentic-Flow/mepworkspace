import { Signal } from '@angular/core';
import { Measurement } from '@hcworkspace/shared/estimating/measurements/model';
import { Observable } from 'rxjs';

export abstract class MeasurementsApi {
  abstract isSummaryOpen: Signal<boolean>;
  abstract isSummaryDownloadInProgress: Signal<boolean>;

  abstract setIsSummaryOpen(isOpen: boolean): void;
  abstract downloadSummary(): void;

  abstract findInSummary(id: string): void;

  abstract getMeasurementsByEstimateId(estimateId: string) : Observable<Measurement[]>;
}
