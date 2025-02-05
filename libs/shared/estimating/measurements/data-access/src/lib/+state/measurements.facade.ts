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
import { firstValueFrom, Subject, takeUntil } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MeasurementsFacade {
  constructor(
    private readonly annotationQuantityProcessor: AnnotationQuantityProcessor,
    private readonly annotationsFacade: AnnotationsFacade, // TODO: annotation api
    private readonly annotationsService: AnnotationsService, // TODO: annotation api
    private readonly estimatesApi: EstimatesApi
  ) {
    this.trackMeasurements();
  }

  private readonly _isInAppMeasurementSummaryEnabled = signal(false);
  readonly isInAppMeasurementSummaryEnabled = this._isInAppMeasurementSummaryEnabled.asReadonly();

  private readonly _selectedEstimateMeasurements = signal<Measurement[]>([]);
  readonly selectedEstimateMeasurements = this._selectedEstimateMeasurements.asReadonly();

  private readonly trackingMeasurements = signal(false);

  toggleIsInAppMeasurementSummaryEnabled(isEnabled: boolean) {
    this._isInAppMeasurementSummaryEnabled.set(isEnabled);

    if (isEnabled) {
      // If the user interacted with the measurement summary at any point this session, we start tracking
      // measurements. Until then, we avoid making any requests to the server.
      this.trackingMeasurements.set(true);
    }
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
