import { Injectable } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { NotificationMessage } from './models/notification-message';

@Injectable({
  providedIn: 'root',
})
export class NotificationsHandler {
  handle(message: NotificationMessage) {
    switch (message.action) {
      case NOTIFICATION_COMMANDS.addTakeoff: {
        const { takeoffId, takeoffMode, drawingId, systemId, systemName } = message.actionParams;
        this.addTakeoff(takeoffId, takeoffMode, drawingId, systemId, systemName);
        break;
      }
      default: {
        console.warn('handler not implemented', message);
        break;
      }
    }
  }

  private addTakeoff(takeoffId: string, takeoffMode: string, drawingId: string, layerId: string, layerName: string) {
    console.warn('addTakeoff handler not implemented', {
      takeoffId,
      takeoffMode,
      drawingId,
      layerId,
      layerName,
    });
  }
}
