import { effect, Injectable, signal } from '@angular/core';
import { AnnotationsFacade, AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupType,
  Measurement,
  TakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Store } from '@ngrx/store';
import { firstValueFrom, Subject, takeUntil } from 'rxjs';
import { MeasurementsActions } from './measurements.actions';
import { getIsSummaryOpen, getTrackingMeasurements } from './measurements.selectors';

@Injectable({ providedIn: 'root' })
export class MeasurementsFacade {
  constructor(
    private readonly annotationQuantityProcessor: AnnotationQuantityProcessor,
    private readonly annotationsFacade: AnnotationsFacade, // TODO: annotation api
    private readonly annotationsService: AnnotationsService, // TODO: annotation api
    private readonly estimatesApi: EstimatesApi,
    private readonly store: Store
  ) {
    this.trackMeasurements();
  }

  readonly isSummaryOpen = this.store.selectSignal(getIsSummaryOpen);

  private readonly trackingMeasurements = this.store.selectSignal(getTrackingMeasurements);

  private readonly _selectedEstimateMeasurements = signal<Measurement[]>([]);
  readonly selectedEstimateMeasurements = this._selectedEstimateMeasurements.asReadonly();

  setIsSummaryOpen(isOpen: boolean) {
    this.store.dispatch(MeasurementsActions.setIsSummaryOpen({ isOpen }));
  }

  private trackMeasurements() {
    const getMeasurementsRequest$ = new Subject<void>();
    effect(
      () => {
        getMeasurementsRequest$.next(); // ensures any pending request is cancelled

        if (!this.trackingMeasurements()) {
          return;
        }

        this._selectedEstimateMeasurements.set([]);

        firstValueFrom(
          this.annotationsService
            .getMeasurementsByEstimateId(this.estimatesApi.selectedEstimateId())
            .pipe(takeUntil(getMeasurementsRequest$))
        )
          .then((measurements) => {
            this._selectedEstimateMeasurements.set(measurements);
          })
          .catch((err) => {
            console.debug(
              'Failed to get measurements (the request may have been cancelled because we got a new selected estimate).',
              err
            );
          });
      },
      { allowSignalWrites: true }
    );

    effect(
      () => {
        if (!this.trackingMeasurements()) {
          return;
        }

        const selectedDrawingMeasurements = this.annotationsFacade
          .annotationGroups()
          .filter((group): group is AnnotationGroup<TakeoffAnnotation> => {
            const groupType = group.annotations[0].groupType;
            return (
              groupType === AnnotationGroupType.manualCountTakeoff ||
              groupType === AnnotationGroupType.autoCountTakeoff ||
              groupType === AnnotationGroupType.lengthTakeoff ||
              groupType === AnnotationGroupType.areaTakeoff
            );
          })
          .map((takeoffGroup) => {
            const qty = this.annotationQuantityProcessor.getGroupQuantities(takeoffGroup);
            const measurement: Measurement = {
              id: takeoffGroup.multiPageId || takeoffGroup.id,
              drawingIds: [takeoffGroup.drawingId], // TODO: multi-page?
              layerId: takeoffGroup.annotations[0].layerId,
              annotationDescription: takeoffGroup.customDescription,
              itemDescription: takeoffGroup.description,
              area: qty.totalArea,
              length: qty.totalLength,
              count: qty.countedCount,
              groupType: takeoffGroup.annotations[0].groupType,
              isLinked: Boolean(takeoffGroup.estimateLineItemId),
              userName: takeoffGroup.user?.name,
            };
            return measurement;
          });

        const selectedDrawingId = selectedDrawingMeasurements[0]?.drawingIds[0]; // TODO: delete last annotation?
        if (!selectedDrawingId) {
          return;
        }

        this._selectedEstimateMeasurements.update((selectedEstimateMeasurements) =>
          selectedEstimateMeasurements
            .filter((m) => !m.drawingIds.includes(selectedDrawingId)) // TODO: replace multi-page?
            .concat(selectedDrawingMeasurements)
        );
      },
      { allowSignalWrites: true }
    );
  }
}
