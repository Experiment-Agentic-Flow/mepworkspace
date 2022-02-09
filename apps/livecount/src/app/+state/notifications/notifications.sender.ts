import { Injectable, OnDestroy } from '@angular/core';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { NotificationMessage } from './models/notification-message';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class NotificationsSender implements OnDestroy {
  private unsubscribe = new Subject();

  constructor(private drawingsFacade: DrawingsFacade) {}

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  initialize(sendMessage: (message: NotificationMessage) => void) {
    this.drawingsFacade.selectedId$.pipe(takeUntil(this.unsubscribe)).subscribe((drawingId) => {
      sendMessage({
        action: NOTIFICATION_COMMANDS.setDrawingActive,
        actionParams: { drawingId },
      });
    });
  }
}
