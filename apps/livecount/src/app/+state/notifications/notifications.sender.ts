import { Injectable, OnDestroy } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { ActiveCanvasService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { Subject, combineLatest } from 'rxjs';
import { filter, map, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { SentNotificationMessage } from './models/notification-message';

@Injectable({
  providedIn: 'root',
})
export class NotificationsSender implements OnDestroy {
  private unsubscribe = new Subject<void>();

  constructor(
    private activeCanvasService: ActiveCanvasService,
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

    this.annotationsFacade.annotationQtyOrLinkChanged$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(({ changedAnnotationGroupIds }) => {
        this.getTakeoffData(changedAnnotationGroupIds)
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
      .pipe(withLatestFrom(this.annotationsFacade.selectionFromExternal$), takeUntil(this.unsubscribe))
      .subscribe(([selectedAnnotation, isExternal]) => {
        if (!isExternal && selectedAnnotation?.estimateLineItemId) {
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

        const nextTakeoffId = this.graphicalTakeoffApi.nextTakeoff?.takeoffId;
        // only clear next takeoff if it is the one being saved because
        // other takeoffs may be modified during linking with estimating
        if (takeoffIds.includes(nextTakeoffId)) {
          this.graphicalTakeoffApi.clearNextTakeoff();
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
