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
    private annotationSerializer: AnnotationSerializer,
    private annotationsFacade: AnnotationsFacade,
    private drawingsFacade: DrawingsFacade
  ) {}

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  initialize(sendMessageCallback: (message: NotificationMessage) => void) {
    this.annotationsFacade.annotationsSaved$.pipe(takeUntil(this.unsubscribe)).subscribe(({ annotationGroupIds }) => {
      annotationGroupIds.forEach((groupId) => {
        this.getTakeoffData(groupId)
          .pipe(filter((data) => Boolean(data)))
          .subscribe((data) => {
            sendMessageCallback(data);
          });
      });
    });

    this.drawingsFacade.selectedId$.pipe(takeUntil(this.unsubscribe)).subscribe((drawingId) => {
      sendMessageCallback({
        action: NOTIFICATION_COMMANDS.setDrawingActive,
        actionParams: { drawingId },
      });
    });
  }

  private getTakeoffData(groupId: string): Observable<NotificationMessage> {
    return combineLatest([this.annotationsFacade.annotationGroups$, this.drawingsFacade.activeDrawingScale$]).pipe(
      take(1),
      map(([annotationGroups, activeDrawingScale]) => {
        const group = annotationGroups.find((x) => x.id === groupId);
        const takeoffId = group?.estimateLineItemId;
        if (!takeoffId) {
          return;
        }

        const uom = activeDrawingScale.drawingUoM.abbreviation;
        const drawingId = group.drawingId;

        const annotations = this.annotationSerializer.ungroup(group); // TODO: use getAnnotationGroupCounts
        const quantity = this.annotationQuantityProcessor.getObjectGroupCounts(annotations);

        return {
          action: NOTIFICATION_COMMANDS.updateTakeoffData,
          actionParams: {
            counts: [
              {
                takeoffId, // TODO: send multiple takeoffId at a time
                measurements: [
                  // TODO: send multiple measurements for the same takeoffId
                  {
                    measurementId: group.id,
                    pointCount: quantity.countedCount,
                    segmentCount: quantity.countedSegments,
                    length: quantity.countedLength,
                    uom: uom,
                    area: 0,
                  },
                ],
              },
            ],
            drawingId,
          },
        };
      })
    );
  }
}
