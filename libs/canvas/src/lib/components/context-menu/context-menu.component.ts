import { Component, Input, OnDestroy } from '@angular/core';
import { StateService, ToolsService } from '@hcworkspace/canvas';
import {
  CanvasManager,
  ContextInfo,
  ContextProcessor,
  CursorEventsProcessor,
} from '@hcworkspace/shared/canvas-framework/util';
import { TranslocoService } from '@ngneat/transloco';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-canvas-context-menu',
  templateUrl: './context-menu.component.html',
  styleUrls: ['./context-menu.component.scss'],
})
export class ContextMenuComponent implements OnDestroy {
  /** HTML selector for the target element where context menu event should be handled. */
  @Input() target: string;

  private alive = true;
  private enableManualCountTool = false;
  private enableLengthTool = false;

  constructor(
    private canvasManager: CanvasManager,
    private contextProcessor: ContextProcessor,
    private cursorProcessor: CursorEventsProcessor,
    private translocoService: TranslocoService,
    private toolsService: ToolsService,
    private stateService: StateService
  ) {
    this.stateService.enableManualCountTool$.pipe(takeWhile(() => this.alive)).subscribe((enableManualCountTool) => {
      this.enableManualCountTool = enableManualCountTool;
    });
    stateService.enableLengthTool$.pipe(takeWhile(() => this.alive)).subscribe((enableLengthTool) => {
      this.enableLengthTool = enableLengthTool;
    });
  }
  ngOnDestroy(): void {
    this.alive = false;
  }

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
      if (this.enableManualCountTool || this.enableLengthTool) {
        const { selectedObject } = contextInfo;

        this.items.push({
          id: 'addToRunMenuItem',
          text: this.translocoService.translate('graphicalTakeoff.contextMenu.addToRun'),
          cssStyle: '',
          callback: () => {
            const command = {
              //create a clone
              ...this.toolsService.getCanvasTools().find((t) => t.tool?.name === selectedObject.groupType),
            };

            if (command.tool) {
              command.tool.isAddition = true;
              command.tool.groupId = selectedObject.groupId;
              this.canvasManager.changeTool(command);
            }
          },
        });
      }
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
  }
}

interface ContextMenuItem {
  id: string;
  text: string;
  cssStyle: string;
  callback: () => void;
}
