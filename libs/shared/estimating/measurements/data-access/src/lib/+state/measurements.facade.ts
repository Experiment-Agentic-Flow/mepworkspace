import { effect, Injectable, signal } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MeasurementsEvents } from '@hcworkspace/shared/estimating/measurements/api';
import { Measurement, MeasurementPatch } from '@hcworkspace/shared/estimating/measurements/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Store } from '@ngrx/store';
import { firstValueFrom, Subject, takeUntil } from 'rxjs';
import { MeasurementService } from '../services/measurement.service';
import { MeasurementsMapper } from '../util/measurements-mapper';
import { MeasurementsActions } from './measurements.actions';
import { getIsSummaryDownloadInProgress, getIsSummaryOpen, getTrackingMeasurements } from './measurements.selectors';

@Injectable({ providedIn: 'root' })
export class MeasurementsFacade {
  constructor(
    private readonly annotationsApi: AnnotationsApi,
    private readonly estimatesApi: EstimatesApi,
    private readonly measurementService: MeasurementService,
    private readonly measurementsMapper: MeasurementsMapper,
    private readonly mepToastService: MepToastService,
    private readonly store: Store,
    private readonly translocoService: TranslocoService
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

  async patchMeasurementById(measurementId: string, patch: MeasurementPatch) {
    const updatedMeasurement = await firstValueFrom(
      this.measurementService.patchMeasurementById(measurementId, patch)
    ).catch(() => {
      this.mepToastService.error(this.translocoService.translate('measurements.failedToUpdateMeasurement'));
    });
    if (!updatedMeasurement) {
      return;
    }

    this._selectedEstimateMeasurements.update((measurements) => {
      return measurements.map((measurement) => {
        return measurement.id === updatedMeasurement.id ? updatedMeasurement : measurement;
      });
    });
    this.store.dispatch(MeasurementsEvents.measurementPatched({ measurementId, patch }));
  }

  private trackMeasurements() {
    // request all measurements from server only once (or again if estimate changes)
    this.fetchMeasurementsOnEstimateChange();

    // keep measurements list up to date as annotations are loaded and changed on the selected drawing
    this.updateMeasurementsOnAnnotationChanges();
  }

  private fetchMeasurementsOnEstimateChange() {
    const getMeasurementsRequest$ = new Subject<void>();
    effect(async () => {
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
          this.measurementService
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
    });
  }

  private updateMeasurementsOnAnnotationChanges() {
    effect(() => {
      if (!this.trackingMeasurements()) {
        return;
      }

      const annotationLoadData = this.annotationsApi.annotationLoadData();
      if (!annotationLoadData.loaded) {
        return;
      }

      const visibleAnnotationGroups = annotationLoadData.annotationGroups.filter(
        (group) => group.annotations[0].visible
      );
      const workspaceNamesById: Record<string, string> = {};
      visibleAnnotationGroups.forEach((group) => {
        const annotation = group.annotations[0];
        if (
          annotation.groupType === AnnotationGroupType.rectangularWorkspace ||
          annotation.groupType === AnnotationGroupType.polygonWorkspace
        ) {
          workspaceNamesById[annotation.id] = annotation.label;
        }
      });
      const selectedDrawingMeasurements = this.measurementsMapper.fromAnnotationGroups(
        visibleAnnotationGroups,
        workspaceNamesById
      );

      this._selectedEstimateMeasurements.update((selectedEstimateMeasurements) =>
        selectedEstimateMeasurements
          .filter(
            (existingMeasurement) =>
              !existingMeasurement.drawingIds.includes(annotationLoadData.drawingId) &&
              !selectedDrawingMeasurements.find(
                (currentMeasurement) => existingMeasurement.id === currentMeasurement.id
              )
          )
          .concat(selectedDrawingMeasurements)
      );
    });
  }
}
