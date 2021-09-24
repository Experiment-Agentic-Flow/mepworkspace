import { Component, Input } from '@angular/core';
import { ToolsService } from '../../services/tools.service';
import {
  CanvasManager,
  ContextInfo,
  ContextProcessor,
  CursorEventsProcessor,
  KeyboardEventsHandler,
} from '@hcworkspace/shared/canvas-framework/util';
import { TranslocoService } from '@ngneat/transloco';
import { ObjectEventsProcessor } from 'libs/shared/canvas-framework/util/src/lib/events/object-events.processor';

@Component({
  selector: 'mep-canvas-context-menu',
  templateUrl: './context-menu.component.html',
  styleUrls: ['./context-menu.component.scss'],
})
export class ContextMenuComponent {
  /** HTML selector for the target element where context menu event should be handled. */
  @Input() target: string;

  constructor(
    private canvasManager: CanvasManager,
    private contextProcessor: ContextProcessor,
    private cursorProcessor: CursorEventsProcessor,
    private keyboardEventsHandler: KeyboardEventsHandler,
    private translocoService: TranslocoService,
    private toolsService: ToolsService,
    private objectEventsProcessor: ObjectEventsProcessor
  ) {}

  readonly items: ContextMenuItem[] = [];

  onShowing(e: { jQEvent?: MouseEvent; cancel?: boolean }) {
    const mouseEvent = e?.jQEvent;
    if (!mouseEvent) {
      return;
    }

    const contextInfo = this.cursorProcessor.onContextMenu(mouseEvent);
    if (!contextInfo) {
      e.cancel = true;
      return;
    }

    this.items.length = 0;

    this.addMenuItemsForAnnotations(contextInfo);
    this.addMenuItemsForAnnotationOrder(contextInfo);
    this.addMenuItemsForActiveRun(contextInfo);
    this.addMenuItemsForWorkspace(contextInfo);
  }

  private addMenuItemsForAnnotations(contextInfo: ContextInfo) {
    if (this.contextProcessor.canAddToRun(contextInfo)) {
      const { selectedObject } = contextInfo;
      const tool = this.toolsService.getAdditionTool(selectedObject);
      if (tool) {
        this.items.push({
          id: 'addToRunMenuItem',
          text: this.translocoService.translate('graphicalTakeoff.contextMenu.addToRun'),
          cssStyle: '',
          callback: () => {
            this.canvasManager.changeTool(tool);
          },
        });
      }
    }
    if (this.contextProcessor.canDelete(contextInfo)) {
      this.items.push({
        id: 'deleteAnnotationMenuItem',
        text: this.translocoService.translate('graphicalTakeoff.contextMenu.deleteAnnotation'),
        cssStyle: this.items.length > 0 ? 'border-top: 1px solid #C4C4C4;' : '',
        callback: () => {
          this.objectEventsProcessor.deleteActiveObjects(false);
        },
      });
    }
  }

  private addMenuItemsForActiveRun(contextInfo: ContextInfo) {
    if (this.contextProcessor.canEndRun(contextInfo)) {
      this.items.push({
        id: 'commitRunMenuItem',
        text: this.translocoService.translate('graphicalTakeoff.contextMenu.commit'),
        cssStyle: '',
        callback: () => this.canvasManager.endRun(false),
      });
    }

    if (this.contextProcessor.canUndoInRun(contextInfo)) {
      this.items.push({
        id: 'undoInRunMenuItem',
        text: this.translocoService.translate('graphicalTakeoff.contextMenu.undoInRun'),
        cssStyle: this.items.length > 0 ? 'border-top: 1px solid #C4C4C4;' : '',
        callback: () => this.canvasManager.undoInRun(),
      });
    }

    if (this.contextProcessor.canCancelRun(contextInfo)) {
      this.items.push({
        id: 'cancelRunMenuItem',
        text: this.translocoService.translate('graphicalTakeoff.contextMenu.cancel'),
        cssStyle: '',
        callback: () => this.canvasManager.cancelRun(false),
      });
    }
  }

  private addMenuItemsForAnnotationOrder(contextInfo: ContextInfo) {
    if (!this.contextProcessor.canChangeZOrder(contextInfo)) {
      return;
    }

    const { selectedObject } = contextInfo;
    this.items.push(
      {
        id: 'annotationBringToFront',
        text: this.translocoService.translate('graphicalTakeoff.contextMenu.bringToFront'),
        cssStyle: this.items.length > 0 ? 'border-top: 1px solid #C4C4C4;' : '',
        callback: () => this.canvasManager.changeAnnotationZOrder(selectedObject, 'front'),
      },
      {
        id: 'annotationBringForward',
        text: this.translocoService.translate('graphicalTakeoff.contextMenu.bringForward'),
        cssStyle: '',
        callback: () => this.canvasManager.changeAnnotationZOrder(selectedObject, 'forward'),
      },
      {
        id: 'annotationSendBackward',
        text: this.translocoService.translate('graphicalTakeoff.contextMenu.sendBackward'),
        cssStyle: '',
        callback: () => this.canvasManager.changeAnnotationZOrder(selectedObject, 'backward'),
      },
      {
        id: 'annotationSendToBack',
        text: this.translocoService.translate('graphicalTakeoff.contextMenu.sendToBack'),
        cssStyle: '',
        callback: () => this.canvasManager.changeAnnotationZOrder(selectedObject, 'back'),
      }
    );
  }

  private addMenuItemsForWorkspace(contextInfo: ContextInfo) {
    if (!this.contextProcessor.canToggleLockWorkspace(contextInfo)) {
      return;
    }

    const { selectedObject } = contextInfo;

    if (selectedObject.locked) {
      this.items.push({
        id: 'annotationWorkspaceUnlock',
        text: this.translocoService.translate('graphicalTakeoff.contextMenu.unlock'),
        cssStyle: 'border-top: 1px solid #C4C4C4;',
        callback: () => {
          const direction = selectedObject.selectable ? 'back' : 'front';
          this.canvasManager.changeAnnotationZOrder(selectedObject, direction);
          this.canvasManager.toggleAnnotationLock(selectedObject);
        },
      });
    } else {
      this.items.push({
        id: 'annotationWorkspaceLock',
        text: this.translocoService.translate('graphicalTakeoff.contextMenu.lock'),
        cssStyle: 'border-top: 1px solid #C4C4C4;',
        callback: () => {
          const direction = selectedObject.selectable ? 'back' : 'front';
          this.canvasManager.changeAnnotationZOrder(selectedObject, direction);
          this.canvasManager.toggleAnnotationLock(selectedObject);
        },
      });
    }
  }

  onItemClick(e: { itemData: ContextMenuItem }) {
    e.itemData.callback();
    this.keyboardEventsHandler.toggleListeningToKeyboardEvents(true);
  }
}

interface ContextMenuItem {
  id: string;
  text: string;
  cssStyle: string;
  callback: () => void;
}
