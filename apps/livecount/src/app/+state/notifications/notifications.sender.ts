import { Injectable } from '@angular/core';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { NotificationMessage } from './models/notification-message';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';

@Injectable({
  providedIn: 'root',
})
export class NotificationsSender {
  constructor(private drawingsFacade: DrawingsFacade) {}

  initialize(sendMessage: (message: NotificationMessage) => void) {
    this.drawingsFacade.selectedId$.subscribe((drawingId) => {
      sendMessage({
        action: NOTIFICATION_COMMANDS.setDrawingActive,
        actionParams: { drawingId },
      });
    });
  }
}
