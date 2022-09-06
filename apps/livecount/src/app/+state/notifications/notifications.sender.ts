import { Injectable, OnDestroy } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/annotations/util';
import { ActiveCanvasService } from '@hcworkspace/shared/canvas-framework/util';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { combineLatest, Subject } from 'rxjs';
import { filter, map, take, takeUntil } from 'rxjs/operators';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { SentNotificationMessage } from './models/notification-message';
import { DetachedWindowService } from '@hcworkspace/shared/annotations/feature';

@Injectable({
  providedIn: 'root',
})
export class NotificationsSender implements OnDestroy {
  private unsubscribe = new Subject();

  constructor(
    private activeCanvasService: ActiveCanvasService,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private annotationsFacade: AnnotationsFacade,
    private drawingsFacade: DrawingsFacade,
    private detachedWindowService: DetachedWindowService
  ) {}

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  initialize(sendMessageCallback: (message: SentNotificationMessage) => void) {
    if (this.detachedWindowService.isThisWindowDetached()) {
      return;
    }

    this.annotationsFacade.annotationsSaved$.pipe(takeUntil(this.unsubscribe)).subscribe(({ annotationGroupIds }) => {
      this.getTakeoffData(annotationGroupIds)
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

    this.activeCanvasService.cancelRun$.pipe(takeUntil(this.unsubscribe)).subscribe((isExternal) => {
      if (!isExternal) {
        sendMessageCallback({
          action: NOTIFICATION_COMMANDS.cancelTakeoff,
          actionParams: {},
        });
      }
    });

    this.annotationsFacade.selectedAnnotationGroup$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((selectedAnnotation) => {
        if (selectedAnnotation?.estimateLineItemId) {
          sendMessageCallback({
            action: NOTIFICATION_COMMANDS.selectTakeoff,
            actionParams: { takeoffId: [selectedAnnotation.estimateLineItemId] },
          });
        }
      });
  }

  private getTakeoffData(groupIds: string[]) {
    const newMultiPageId = this.activeCanvasService.currentMultiPageRunInfo?.isNew
      ? this.activeCanvasService.currentMultiPageRunInfo?.multiPageId
      : null;
    return combineLatest([this.annotationsFacade.annotationGroups$, this.drawingsFacade.activeDrawingScale$]).pipe(
      take(1),
      map(([annotationGroups, activeDrawingScale]) => {
        const takeoffIds = annotationGroups
          .filter(
            (group) =>
              groupIds.includes(group.id) &&
              group.estimateLineItemId &&
              (!group.multiPageId || group.multiPageId !== newMultiPageId)
          )
          .map((group) => group.estimateLineItemId);
        if (takeoffIds.length < 1) {
          return;
        }

        const nextTakeoffId = this.activeCanvasService.nextTakeoff?.takeoffId;
        // only clear next takeoff if it is the one being saved because
        // other takeoffs may be modified during linking with estimating
        if (takeoffIds.includes(nextTakeoffId)) {
          this.activeCanvasService.clearNextTakeoff();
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
