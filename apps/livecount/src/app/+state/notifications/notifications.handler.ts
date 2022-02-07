import { Injectable } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { ToolsProvider, ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { NotificationMessage } from './models/notification-message';

@Injectable({
  providedIn: 'root',
})
export class NotificationsHandler {
  constructor(private annotationsFacade: AnnotationsFacade, private toolsProvider: ToolsProvider) {}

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
    const tool = this.getToolByTakeoffMode(takeoffMode);
    tool.tool.takeoffId = takeoffId;

    this.annotationsFacade.setActiveCanvasCommand(tool);
  }

  private getToolByTakeoffMode(takeoffMode) {
    switch (takeoffMode) {
      case 'Length': {
        return this.toolsProvider.connectedLine;
      }
      case 'Count': {
        return this.toolsProvider.pointGroup;
      }
      // case 'Area': {
      //   return this.toolsProvider.area;
      // }
      default: {
        throw new Error(`Failed to handle "addTakeoff": takeoffMode="${takeoffMode} not supported`);
      }
    }
  }
}
