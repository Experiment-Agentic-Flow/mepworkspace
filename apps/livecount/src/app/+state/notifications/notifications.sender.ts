import { Injectable, OnDestroy } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationQuantityProcessor, AnnotationSerializer } from '@hcworkspace/shared/annotations/util';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { combineLatest, Observable, Subject } from 'rxjs';
import { filter, map, take, takeUntil } from 'rxjs/operators';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { NotificationMessage } from './models/notification-message';

@Injectable({
  providedIn: 'root',
})
export class NotificationsSender implements OnDestroy {
  private unsubscribe = new Subject();

  constructor(
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private annotationsFacade: AnnotationsFacade,
    private drawingsFacade: DrawingsFacade
  ) {}

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  initialize(sendMessageCallback: (message: NotificationMessage) => void) {
    this.annotationsFacade.annotationsSaved$.pipe(takeUntil(this.unsubscribe)).subscribe(({ annotationGroupIds }) => {
      this.getTakeoffData(annotationGroupIds)
        .pipe(filter((data) => Boolean(data)))
        .subscribe((data) => {
          sendMessageCallback(data);
        });
    });

    this.drawingsFacade.selectedId$.pipe(takeUntil(this.unsubscribe)).subscribe((drawingId) => {
      sendMessageCallback({
        action: NOTIFICATION_COMMANDS.setDrawingActive,
        actionParams: { drawingId },
      });
    });
  }

  private getTakeoffData(groupIds: string[]): Observable<NotificationMessage> {
    return combineLatest([this.annotationsFacade.annotationGroups$, this.drawingsFacade.activeDrawingScale$]).pipe(
      take(1),
      map(([annotationGroups, activeDrawingScale]) => {
        const takeoffIds = annotationGroups
          .filter((x) => groupIds.includes(x.id) && x.estimateLineItemId)
          .map((x) => x.estimateLineItemId);
        if (takeoffIds.length < 1) {
          return;
        }

        const uom = activeDrawingScale.drawingUoM.abbreviation;
        const drawingId = annotationGroups[0].drawingId;

        const counts = takeoffIds.map((takeoffId) => {
          const measurements = annotationGroups
            .filter((x) => x.estimateLineItemId === takeoffId)
            .map((group) => {
              const qty = this.annotationQuantityProcessor.getGroupQuantities(group);
              return {
                measurementId: group.id,
                pointCount: qty.countedCount,
                segmentCount: qty.countedSegments,
                length: qty.countedLength,
                uom: uom,
                area: 0,
              };
            });

          return { takeoffId, measurements };
        });

        return {
          action: NOTIFICATION_COMMANDS.updateTakeoffData,
          actionParams: { counts, drawingId },
        };
      })
    );
  }
}
