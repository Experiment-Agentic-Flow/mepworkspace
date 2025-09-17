import { Injectable, OnDestroy } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { Subject, combineLatest } from 'rxjs';
import { distinctUntilChanged, filter, map, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { SentNotificationMessage } from './models/notification-message';

@Injectable({
  providedIn: 'root',
})
export class NotificationsSender implements OnDestroy {
  private unsubscribe = new Subject<void>();

  constructor(
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private annotationsFacade: AnnotationsFacade,
    private drawingsFacade: DrawingsFacade,
    private detachedWindowService: DetachedWindowService,
    private graphicalTakeoffApi: SharedGraphicalTakeoffApi
  ) {}

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  initialize(sendMessageCallback: (message: SentNotificationMessage) => void) {
    if (this.detachedWindowService.isThisWindowDetached()) {
      return;
    }

    this.graphicalTakeoffApi.takeoffQtyOrLinkChanged$.pipe(takeUntil(this.unsubscribe)).subscribe(({ takeoffIds }) => {
      this.getTakeoffData(takeoffIds)
        .pipe(filter((data) => Boolean(data)))
        .subscribe((data) => {
          sendMessageCallback({
            action: NOTIFICATION_COMMANDS.updateTakeoffData,
            actionParams: data,
          });
        });
    });

    this.drawingsFacade.selectedId$
      .pipe(
        filter((drawingId) => Boolean(drawingId)),
        takeUntil(this.unsubscribe)
      )
      .subscribe((drawingId) => {
        sendMessageCallback({
          action: NOTIFICATION_COMMANDS.setDrawingActive,
          actionParams: { drawingId },
        });
      });

    this.graphicalTakeoffApi.cancelRunSuccess$.pipe(takeUntil(this.unsubscribe)).subscribe(({ isExternal }) => {
      if (!isExternal) {
        sendMessageCallback({
          action: NOTIFICATION_COMMANDS.cancelTakeoff,
          actionParams: {},
        });
      }
    });

    this.annotationsFacade.selectedAnnotationGroup$
      .pipe(
        distinctUntilChanged(),
        withLatestFrom(this.annotationsFacade.selectionFromExternal$),
        takeUntil(this.unsubscribe)
      )
      .subscribe(([selectedAnnotation, isExternal]) => {
        if (!isExternal && selectedAnnotation?.estimateLineItemId) {
          sendMessageCallback({
            action: NOTIFICATION_COMMANDS.selectTakeoff,
            actionParams: { takeoffId: [selectedAnnotation.estimateLineItemId] },
          });
        }
      });
  }

  private getTakeoffData(takeoffIds: string[]) {
    return combineLatest([this.annotationsFacade.annotationGroups$, this.drawingsFacade.activeDrawingScale$]).pipe(
      take(1),
      map(([annotationGroups, activeDrawingScale]) => {
        if (takeoffIds.length < 1) {
          return;
        }

        const uom = activeDrawingScale.drawingUoM.abbreviation;

        const counts = takeoffIds.map((takeoffId) => {
          const allMeasurements = annotationGroups
            .filter((group) => group.estimateLineItemId === takeoffId)
            .map((group) => {
              const qty = this.annotationQuantityProcessor.getGroupQuantities(group);
              return {
                measurementId: group.multiPageId || group.id,
                pointCount: qty.countedCount,

                // TODO: is segmentCount even used? https://bitbucket.trimble.tools/projects/mtae/repos/enterprise/browse/Source/Common/LiveCount/Accubid.LiveCount/DigitalMeasuringDeviceAdapter.cs?at=9c84ce027f78da553f25706ba4ea4ffec98cf869#1257
                segmentCount: qty.countedSegments,

                length: qty.countedLength,
                uom: uom,
                area: qty.totalArea,
              };
            });

          //get unique measurement by id
          const measurements = allMeasurements.filter(
            (measurement, i, arr) => arr.findIndex((m) => m.measurementId === measurement.measurementId) === i
          );
          return { takeoffId, measurements };
        });

        return counts;
      })
    );
  }
}
