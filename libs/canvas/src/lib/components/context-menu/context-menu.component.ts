import { Component, Input } from '@angular/core';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
const { GROUP_TYPE } = AnnotationsConstants;
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-canvas-context-menu',
  templateUrl: './context-menu.component.html',
  styleUrls: ['./context-menu.component.scss'],
})
export class ContextMenuComponent {
  /** HTML selector for the target element where context menu event should be handled. */
  @Input() target: string;

  constructor(private canvasManager: CanvasManager, private translocoService: TranslocoService) {}

  readonly items: ContextMenuItem[] = [];

  onShowing(e: { jQEvent?: MouseEvent; cancel?: boolean }) {
    const mouseEvent = e?.jQEvent;
    if (!mouseEvent) {
      return;
    }

    const contextInfo = this.canvasManager.buildContextInfo(mouseEvent);
    if (!contextInfo) {
      e.cancel = true;
      return;
    }

    this.items.length = 0;

    this.addMenuItemsForSelectedObject(contextInfo);
    this.addMenuItemsForActiveRun(contextInfo);
  }

  private addMenuItemsForActiveRun(contextInfo: ContextInfo) {
    if (!contextInfo.activeRun) {
      return;
    }

    if (this.canEndRun(contextInfo)) {
      this.items.push({
        id: 'commitRunMenuItem',
        text: this.translocoService.translate('graphicalTakeoff.contextMenu.commit'),
        callback: () => this.canvasManager.endRun(false),
      });
    }

    if (this.canCancelRun(contextInfo)) {
      this.items.push({
        id: 'cancelRunMenuItem',
        text: this.translocoService.translate('graphicalTakeoff.contextMenu.cancel'),
        callback: () => this.canvasManager.cancelRun(false),
      });
    }
  }

  private canEndRun(contextInfo: ContextInfo) {
    switch (contextInfo.runType) {
      case GROUP_TYPE.connectedLine:
        return contextInfo.runLength >= 3;
      case GROUP_TYPE.pointGroup:
        return contextInfo.runLength >= 1;
      default:
        return false;
    }
  }

  private canCancelRun(contextInfo: ContextInfo) {
    switch (contextInfo.runType) {
      case GROUP_TYPE.connectedLine:
      case GROUP_TYPE.pointGroup:
        return true;
      default:
        return false;
    }
  }

  private addMenuItemsForSelectedObject(contextInfo: ContextInfo) {
    if (!contextInfo.selObjectId) {
      return;
    }

    const selectedObject = contextInfo.objects.find((x) => x.id === contextInfo.selObjectId);
    if (!selectedObject) {
      return;
    }

    this.addMenuItemsForAnnotationOrder(selectedObject);
  }

  private addMenuItemsForAnnotationOrder(selectedObject) {
    if (selectedObject.groupType === GROUP_TYPE.legend) {
      return;
    }

    this.items.push(
      {
        id: 'annotationBringToFront',
        text: this.translocoService.translate('graphicalTakeoff.contextMenu.bringToFront'),
        callback: () => this.canvasManager.changeAnnotationZOrder(selectedObject, 'front'),
      },
      {
        id: 'annotationBringForward',
        text: this.translocoService.translate('graphicalTakeoff.contextMenu.bringForward'),
        callback: () => this.canvasManager.changeAnnotationZOrder(selectedObject, 'forward'),
      },
      {
        id: 'annotationSendBackward',
        text: this.translocoService.translate('graphicalTakeoff.contextMenu.sendBackward'),
        callback: () => this.canvasManager.changeAnnotationZOrder(selectedObject, 'backward'),
      },
      {
        id: 'annotationSendToBack',
        text: this.translocoService.translate('graphicalTakeoff.contextMenu.sendToBack'),
        callback: () => this.canvasManager.changeAnnotationZOrder(selectedObject, 'back'),
      }
    );
  }

  onItemClick(e: { itemData: ContextMenuItem }) {
    e.itemData.callback();
  }
}

interface ContextMenuItem {
  id: string;
  text: string;
  callback: () => void;
}

// TODO: maybe export from canvas-framework
type ContextInfo = ReturnType<CanvasManager['buildContextInfo']>;
