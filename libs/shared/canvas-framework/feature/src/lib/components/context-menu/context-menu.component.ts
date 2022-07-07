import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { ToolsService } from '../../services/tools.service';
import {
  AnnotationDeleteProcessor,
  CanvasManager,
  ContextInfo,
  ContextProcessor,
  CursorEventsProcessor,
  KeyboardEventsHandler,
  AnnotationSplitProcessor,
  AnnotationAddPointProcessor,
} from '@hcworkspace/shared/canvas-framework/util';
import { TranslocoService } from '@ngneat/transloco';
import { AnnotationClipboard } from '../../services/annotation.clipboard';
import { StateService } from '../../application-services/state.service';
import { takeWhile, withLatestFrom } from 'rxjs/operators';
import { CanvasSettings } from '@hcworkspace/shared/user-settings/model';
import { combineLatest } from 'rxjs';
import { ScaleType } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-canvas-context-menu',
  templateUrl: './context-menu.component.html',
  styleUrls: ['./context-menu.component.scss'],
})
export class ContextMenuComponent implements OnDestroy {
  /** HTML selector for the target element where context menu event should be handled. */
  @Input() target: string;
  @Input() adderElevationPaneOpen: boolean;

  private BORDER_TOP_STYLE = 'border-top: 1px solid #C4C4C4;';
  private BORDER_BOTTOM_STYLE = 'border-bottom: 1px solid #C4C4C4;';
  private isAlive = true;
  private useCopyPasteAnnotationsFeature = false;
  private useMergeSplitAnnotationsFeature = false;
  private useInsertPointAnnotationsFeature = false;
  private isAddersAndElevationsEnabled = false;
  private isMultiPageRunsEnabled = false;
  private canvasSettings: CanvasSettings;
  isIsometric = false;

  constructor(
    private annotationClipboard: AnnotationClipboard,
    private annotationDeleteProcessor: AnnotationDeleteProcessor,
    private canvasManager: CanvasManager,
    private contextProcessor: ContextProcessor,
    private cursorProcessor: CursorEventsProcessor,
    private keyboardEventsHandler: KeyboardEventsHandler,
    private toolsService: ToolsService,
    private translocoService: TranslocoService,
    private stateService: StateService,
    private annotationSplitProcessor: AnnotationSplitProcessor,
    private annotationAddPointProcessor: AnnotationAddPointProcessor
  ) {
    combineLatest([
      this.stateService.enableCopyPasteAnnotations$,
      this.stateService.enableMergeSplitAnnotations$,
      this.stateService.enableInsertPoint$,
      this.stateService.enableAddersElevation$,
      this.stateService.enableMultiPageRuns$,
      this.stateService.canvasSettings$,
    ])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(
        ([
          enableCopyPaste,
          enableMergeSplit,
          enableInsertPoint,
          enableAddersElevation,
          enableMultiPageRuns,
          canvasSettings,
        ]) => {
          this.useCopyPasteAnnotationsFeature = enableCopyPaste;
          this.useMergeSplitAnnotationsFeature = enableMergeSplit;
          this.useInsertPointAnnotationsFeature = enableInsertPoint;
          this.isAddersAndElevationsEnabled = enableAddersElevation;
          this.isMultiPageRunsEnabled = enableMultiPageRuns;
          this.canvasSettings = canvasSettings;
        }
      );
    this.stateService.selectedDrawing$.pipe(takeWhile(() => this.isAlive)).subscribe((activeDrawing) => {
      this.isIsometric = !!activeDrawing?.scaleId && activeDrawing.scale?.scaleType === ScaleType.NoScale;
    });
  }

  readonly items: ContextMenuItem[] = [];

  onShowing(e: { jQEvent?: MouseEvent; cancel?: boolean }) {
    const mouseEvent = e?.jQEvent;
    if (!mouseEvent) {
      return;
    }

    this.items.length = 0;
    const contextInfo = this.cursorProcessor.onContextMenu(mouseEvent);
    if (!contextInfo) {
      return;
    }

    this.addMenuItemsForAnnotations(contextInfo);
    this.addMenuItemsForAnnotationOrder(contextInfo);
    this.addMenuItemsForActiveRun(contextInfo);
    this.addMenuItemsForWorkspace(contextInfo);
  }

  ngOnDestroy() {
    this.isAlive = false;
  }

  private addMenuItemsForAnnotations(contextInfo: ContextInfo) {
    if (this.contextProcessor.canAddToRun(contextInfo)) {
      const { selectedObject } = contextInfo;
      const tool = this.toolsService.getAdditionTool(selectedObject);
      if (tool) {
        this.items.push({
          id: 'addToRunMenuItem',
          text: this.translocoService.translate('canvas.contextMenu.addToRun'),
          disabled: this.isIsometric,
          cssStyle: '',
          callback: () => {
            this.canvasManager.changeTool(tool);
          },
        });
      }
    }

    if (this.useInsertPointAnnotationsFeature && this.contextProcessor.canAddPointToLine(contextInfo)) {
      this.items.push({
        id: 'addPointMenuItem',
        text: this.translocoService.translate('canvas.contextMenu.addPoint'),
        cssStyle: '',
        callback: () => {
          this.annotationAddPointProcessor.addPointToLine(
            contextInfo.group,
            contextInfo.selectedObject,
            contextInfo.canvasClickPoint
          );
        },
      });
    }

    if (this.useMergeSplitAnnotationsFeature && this.contextProcessor.canSplit(contextInfo)) {
      this.items.push({
        id: 'splitMenuItem',
        text: this.translocoService.translate('canvas.contextMenu.split'),
        cssStyle: '',
        callback: () => {
          this.annotationSplitProcessor.splitAnnotationGroup(contextInfo);
        },
      });
    }

    if (this.useMergeSplitAnnotationsFeature && this.contextProcessor.canMerge(contextInfo)) {
      this.items.push({
        id: 'mergeMenuItem',
        text: this.translocoService.translate('canvas.contextMenu.merge'),
        cssStyle: '',
        callback: () => {
          this.canvasManager.activateMergeMode(contextInfo);
        },
      });
    }

    if (this.useCopyPasteAnnotationsFeature && this.contextProcessor.canCopy(contextInfo)) {
      const copyMenuItem = {
        id: 'copyMenuItem',
        text: this.translocoService.translate('canvas.contextMenu.copy'),
        cssStyle: this.items.length > 0 ? this.BORDER_TOP_STYLE : '',
        disabled: !this.annotationClipboard.canCopy(),
        callback: () => {
          this.annotationClipboard.copy();
        },
      };

      if (copyMenuItem.disabled) {
        if (this.items.length > 0) {
          this.items[this.items.length - 1].cssStyle = this.BORDER_BOTTOM_STYLE;
          copyMenuItem.cssStyle = '';
        }
      }

      this.items.push(copyMenuItem);
    }

    if (
      this.useCopyPasteAnnotationsFeature &&
      this.contextProcessor.canPaste(contextInfo) &&
      this.annotationClipboard.canPaste()
    ) {
      this.items.push({
        id: 'pasteMenuItem',
        text: this.translocoService.translate('canvas.contextMenu.paste'),
        cssStyle: '',
        callback: () => {
          this.annotationClipboard.paste();
        },
      });
    }

    if (this.contextProcessor.canDelete(contextInfo)) {
      this.items.push({
        id: 'deleteAnnotationMenuItem',
        text: this.translocoService.translate('canvas.contextMenu.deleteAnnotation'),
        cssStyle: '',
        callback: () => {
          this.annotationDeleteProcessor.deleteActiveObjects();
        },
      });
    }
  }

  private addMenuItemsForActiveRun(contextInfo: ContextInfo) {
    if (this.contextProcessor.canEndRun(contextInfo)) {
      this.items.push({
        id: 'commitRunMenuItem',
        text: this.translocoService.translate('canvas.contextMenu.commit'),
        cssStyle: '',
        callback: () => this.canvasManager.endRun(false),
      });
    }

    if (this.isMultiPageRunsEnabled && this.contextProcessor.canMultiPageRun(contextInfo)) {
      this.items.push({
        id: 'multiPageRunMenuItem',
        text: this.translocoService.translate('canvas.contextMenu.multiPageRun'),
        disabled: this.isIsometric,
        cssStyle: '',
        callback: () => this.canvasManager.endRun(true),
      });
    }

    //adders and elevation
    if (this.isAddersAndElevationsEnabled && this.contextProcessor.canToggleAddersAndElevations(contextInfo)) {
      if (this.canvasSettings.verticalLength === 'Adder') {
        this.items.push({
          id: 'toggleAddersMenuItem',
          text: this.getAdderMenuItemText(),
          cssStyle: '',
          disabled: this.isIsometric,
          callback: () => this.canvasManager.toggleAddersAndElevationsMode(),
        });
      } else if (this.canvasSettings.verticalLength === 'Elevation') {
        this.items.push({
          id: 'toggleElevationMenuItem',
          text: this.getElevationMenuItemText(),
          cssStyle: '',
          disabled: this.isIsometric,
          callback: () => this.canvasManager.toggleAddersAndElevationsMode(),
        });
      }
    }

    if (this.contextProcessor.canUndoInRun(contextInfo)) {
      this.items.push({
        id: 'undoInRunMenuItem',
        text: this.translocoService.translate('canvas.contextMenu.undoInRun'),
        cssStyle: this.items.length > 0 ? this.BORDER_TOP_STYLE : '',
        callback: () => this.canvasManager.undoInRun(),
      });
    }

    if (this.contextProcessor.canCancelRun(contextInfo)) {
      this.items.push({
        id: 'cancelRunMenuItem',
        text: this.translocoService.translate('canvas.contextMenu.cancel'),
        cssStyle: '',
        callback: () => this.canvasManager.cancelRun(false),
      });
    }
  }

  private getAdderMenuItemText() {
    if (!this.adderElevationPaneOpen) {
      return this.translocoService.translate('canvas.contextMenu.adder.enable');
    }
    return this.translocoService.translate('canvas.contextMenu.adder.disable');
  }

  private getElevationMenuItemText() {
    if (!this.adderElevationPaneOpen) {
      return this.translocoService.translate('canvas.contextMenu.elevation.enable');
    }
    return this.translocoService.translate('canvas.contextMenu.elevation.disable');
  }

  private addMenuItemsForAnnotationOrder(contextInfo: ContextInfo) {
    if (!this.contextProcessor.canChangeZOrder(contextInfo)) {
      return;
    }

    const { selectedObject } = contextInfo;
    this.items.push(
      {
        id: 'annotationBringToFront',
        text: this.translocoService.translate('canvas.contextMenu.bringToFront'),
        cssStyle: this.items.length > 0 ? this.BORDER_TOP_STYLE : '',
        callback: () => this.canvasManager.changeAnnotationZOrder(selectedObject, 'front'),
      },
      {
        id: 'annotationBringForward',
        text: this.translocoService.translate('canvas.contextMenu.bringForward'),
        cssStyle: '',
        callback: () => this.canvasManager.changeAnnotationZOrder(selectedObject, 'forward'),
      },
      {
        id: 'annotationSendBackward',
        text: this.translocoService.translate('canvas.contextMenu.sendBackward'),
        cssStyle: '',
        callback: () => this.canvasManager.changeAnnotationZOrder(selectedObject, 'backward'),
      },
      {
        id: 'annotationSendToBack',
        text: this.translocoService.translate('canvas.contextMenu.sendToBack'),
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
        text: this.translocoService.translate('canvas.contextMenu.unlock'),
        cssStyle: this.BORDER_TOP_STYLE,
        callback: () => {
          const direction = selectedObject.selectable ? 'back' : 'front';
          this.canvasManager.changeAnnotationZOrder(selectedObject, direction);
          this.canvasManager.toggleAnnotationLock(selectedObject);
        },
      });
    } else {
      this.items.push({
        id: 'annotationWorkspaceLock',
        text: this.translocoService.translate('canvas.contextMenu.lock'),
        cssStyle: this.BORDER_TOP_STYLE,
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
  disabled?: boolean;
}
