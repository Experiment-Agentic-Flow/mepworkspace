import { effect, Injectable, signal } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Measurement } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Store } from '@ngrx/store';
import { firstValueFrom, Subject, takeUntil } from 'rxjs';
import { MeasurementsMapper } from '../util/measurements-mapper';
import { MeasurementsActions } from './measurements.actions';
import { getIsSummaryDownloadInProgress, getIsSummaryOpen, getTrackingMeasurements } from './measurements.selectors';

@Injectable({ providedIn: 'root' })
export class MeasurementsFacade {
  constructor(
    private readonly annotationsApi: AnnotationsApi,
    private readonly annotationsService: AnnotationsService,
    private readonly estimatesApi: EstimatesApi,
    private readonly measurementsMapper: MeasurementsMapper,
    private readonly store: Store
  ) {
    this.trackMeasurements();
  }

  readonly isSummaryOpen = this.store.selectSignal(getIsSummaryOpen);

  readonly isSummaryDownloadInProgress = this.store.selectSignal(getIsSummaryDownloadInProgress);

  private readonly measurementIdToSelectSubject = new Subject<string>();
  measurementIdToSelect$ = this.measurementIdToSelectSubject.asObservable();

  private readonly trackingMeasurements = this.store.selectSignal(getTrackingMeasurements);

  private readonly _selectedEstimateMeasurements = signal<Measurement[]>([]);
  readonly selectedEstimateMeasurements = this._selectedEstimateMeasurements.asReadonly();

  setIsSummaryOpen(isOpen: boolean) {
    this.store.dispatch(MeasurementsActions.setIsSummaryOpen({ isOpen }));
  }

  downloadSummary() {
    this.store.dispatch(MeasurementsActions.downloadSummary());
  }

  findInSummary(id: string) {
    this.measurementIdToSelectSubject.next(id);
  }

  private trackMeasurements() {
    // request all measurements from server only once (or again if estimate changes)
    this.fetchMeasurementsOnEstimateChange();

    // keep measurements list up to date as annotations are loaded and changed on the selected drawing
    this.updateMeasurementsOnAnnotationChanges();
  }

  private fetchMeasurementsOnEstimateChange() {
    const getMeasurementsRequest$ = new Subject<void>();
    effect(
      async () => {
        getMeasurementsRequest$.next(); // ensures any pending request is cancelled

        if (!this.trackingMeasurements()) {
          return;
        }

        const selectedEstimateId = this.estimatesApi.selectedEstimateId();
        if (!selectedEstimateId) {
          return;
        }

        this._selectedEstimateMeasurements.set([]);

        try {
          const measurements = await firstValueFrom(
            this.annotationsService
              .getMeasurementsByEstimateId(selectedEstimateId)
              .pipe(takeUntil(getMeasurementsRequest$))
          );
          this._selectedEstimateMeasurements.set(measurements);
        } catch (err) {
          console.debug(
            'Failed to get measurements (possible reason: request cancelled because a different estimate was selected or server returned a failure response).',
            err
          );
        }
      },
      { allowSignalWrites: true }
    );
  }

  private updateMeasurementsOnAnnotationChanges() {
    effect(
      () => {
        if (!this.trackingMeasurements()) {
          return;
        }

        const selectedDrawingMeasurements = this.measurementsMapper.fromAnnotationGroups(
          this.annotationsApi.annotationGroups()
        );

        const selectedDrawingId = selectedDrawingMeasurements[0]?.drawingIds[0]; // TODO: delete last annotation?
        if (!selectedDrawingId) {
          return;
        }

        this._selectedEstimateMeasurements.update((selectedEstimateMeasurements) =>
          selectedEstimateMeasurements
            .filter((m) => !m.drawingIds.includes(selectedDrawingId))
            .concat(selectedDrawingMeasurements)
        );
      },
      { allowSignalWrites: true }
    );
  }
}
