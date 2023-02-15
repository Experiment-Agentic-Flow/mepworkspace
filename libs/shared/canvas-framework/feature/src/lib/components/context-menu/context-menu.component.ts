import { Component, Input, OnDestroy } from '@angular/core';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  ActiveCanvasService,
  AnnotationAddPointProcessor,
  AnnotationDeleteProcessor,
  AnnotationSplitProcessor,
  CanvasManager,
  ContextInfo,
  ContextProcessor,
  CursorEventsProcessor,
  KeyboardEventsHandler,
} from '@hcworkspace/shared/canvas-framework/util';
import { CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { AnnotationClipboard } from '../../services/annotation.clipboard';
import { ToolsService } from '../../services/tools.service';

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
  private isAddersAndElevationsEnabled = false;
  private isMultiPageRunsEnabled = false;
  private canvasSettings: CanvasSettings;
  isIsometric = false;

  constructor(
    private activeCanvasService: ActiveCanvasService,
    private annotationAddPointProcessor: AnnotationAddPointProcessor,
    private annotationClipboard: AnnotationClipboard,
    private annotationDeleteProcessor: AnnotationDeleteProcessor,
    private annotationSplitProcessor: AnnotationSplitProcessor,
    private canvasManager: CanvasManager,
    private contextProcessor: ContextProcessor,
    private cursorProcessor: CursorEventsProcessor,
    private keyboardEventsHandler: KeyboardEventsHandler,
    private stateService: StateService,
    private toolsService: ToolsService,
    private translocoService: TranslocoService
  ) {
    combineLatest([
      this.stateService.enableCopyPasteAnnotations$,
      this.stateService.enableMergeSplitAnnotations$,
      this.stateService.enableAddersElevation$,
      this.stateService.enableMultiPageRuns$,
      this.stateService.canvasSettings$,
    ])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(([enableCopyPaste, enableMergeSplit, enableAddersElevation, enableMultiPageRuns, canvasSettings]) => {
        this.useCopyPasteAnnotationsFeature = enableCopyPaste;
        this.useMergeSplitAnnotationsFeature = enableMergeSplit;
        this.isAddersAndElevationsEnabled = enableAddersElevation;
        this.isMultiPageRunsEnabled = enableMultiPageRuns;
        this.canvasSettings = canvasSettings;
      });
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
    this.addMenuItemsForLinkToEstimating(contextInfo);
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
          callback: () => {
            this.canvasManager.changeTool(tool);
          },
        });
      }
    }

    if (this.contextProcessor.canToggleIncludeInCount(contextInfo)) {
      this.items.push({
        id: 'includeInCountMenuItem',
        text: contextInfo.selectedObject.counted
          ? this.translocoService.translate('canvas.contextMenu.excludeFromCount')
          : this.translocoService.translate('canvas.contextMenu.includeInCount'),
        callback: () => {
          const objectProperties = {
            groupId: contextInfo.selectedObject.groupId,
            id: contextInfo.selectedObject.id,
            counted: !contextInfo.selectedObject.counted,
          };
          this.canvasManager.updateObjectCountById(objectProperties);
        },
      });
    }

    if (this.contextProcessor.canAddPointToLine(contextInfo)) {
      this.items.push({
        id: 'addPointMenuItem',
        text: this.translocoService.translate('canvas.contextMenu.addPoint'),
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
        callback: () => {
          this.annotationSplitProcessor.splitAnnotationGroup(contextInfo);
        },
      });
    }

    if (this.useMergeSplitAnnotationsFeature && this.contextProcessor.canMerge(contextInfo)) {
      this.items.push({
        id: 'mergeMenuItem',
        text: this.translocoService.translate('canvas.contextMenu.merge'),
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
        callback: () => {
          this.annotationClipboard.paste();
        },
      });
    }

    if (this.contextProcessor.canDelete(contextInfo)) {
      this.items.push({
        id: 'deleteAnnotationMenuItem',
        text: this.translocoService.translate('canvas.contextMenu.deleteAnnotation'),
        callback: () => {
          this.annotationDeleteProcessor.deleteActiveObjects();
        },
      });
    }
  }

  private addMenuItemsForLinkToEstimating(contextInfo: ContextInfo) {
    if (this.contextProcessor.canLinkToEstimating(contextInfo)) {
      this.items.push({
        id: 'contextLinkToEstimating',
        text: this.translocoService.translate('canvas.contextMenu.linkToEstimating'),
        callback: () => {
          this.canvasManager.clearSelection();
          this.stateService.linkAnnotationGroup(
            contextInfo.selectedObject.groupId,
            this.activeCanvasService.nextTakeoff.takeoffId
          );
        },
      });
    }

    if (this.contextProcessor.canCancelLinkToEstimating(contextInfo)) {
      this.items.push({
        id: 'cancelLinkToEstimating',
        text: this.translocoService.translate('canvas.contextMenu.cancel'),
        callback: () => {
          this.canvasManager.cancelLinkToEstimatingStep();
        },
      });
    }
  }

  private addMenuItemsForActiveRun(contextInfo: ContextInfo) {
    if (this.contextProcessor.canEndRun(contextInfo)) {
      this.items.push({
        id: 'commitRunMenuItem',
        text: this.translocoService.translate('canvas.contextMenu.commit'),
        callback: () => this.canvasManager.endRun(false),
      });
    }

    if (this.isMultiPageRunsEnabled && this.contextProcessor.canMultiPageRun(contextInfo)) {
      this.items.push({
        id: 'multiPageRunMenuItem',
        text: this.translocoService.translate('canvas.contextMenu.multiPageRun'),
        disabled: this.isIsometric,
        callback: () => this.canvasManager.endRun(true),
      });
    }

    //adders and elevation
    if (this.isAddersAndElevationsEnabled && this.contextProcessor.canToggleAddersAndElevations(contextInfo)) {
      if (this.canvasSettings.verticalLength === 'Adder') {
        this.items.push({
          id: 'toggleAddersMenuItem',
          text: this.getAdderMenuItemText(),
          disabled: this.isIsometric,
          callback: () => this.canvasManager.toggleAddersAndElevationsMode(),
        });
      } else if (this.canvasSettings.verticalLength === 'Elevation') {
        this.items.push({
          id: 'toggleElevationMenuItem',
          text: this.getElevationMenuItemText(),
          disabled: this.isIsometric,
          callback: () => this.canvasManager.toggleAddersAndElevationsMode(),
        });
      }
    }

    if (this.contextProcessor.canNextInDrawingCompare(contextInfo)) {
      this.items.push({
        id: 'nextInDrawingCompareMenuItem',
        text: this.translocoService.translate('canvas.contextMenu.next'),
        disabled: this.contextProcessor.nextDisabledInDrawingCompare(contextInfo),
        cssStyle: this.items.length > 0 ? this.BORDER_TOP_STYLE : '',
        callback: () => this.canvasManager.nextOnDrawingCompare(),
      });
    }

    if (this.contextProcessor.canUndoInRun(contextInfo)) {
      this.items.push({
        id: 'undoInRunMenuItem',
        text: this.translocoService.translate('canvas.contextMenu.undoInRun'),
        disabled: this.contextProcessor.undoDisabled(contextInfo),
        cssStyle: this.items.length > 0 ? this.BORDER_TOP_STYLE : '',
        callback: () => this.canvasManager.undoInRun(),
      });
    }

    if (this.contextProcessor.canCancelRun(contextInfo)) {
      this.items.push({
        id: 'cancelRunMenuItem',
        text: this.translocoService.translate('canvas.contextMenu.cancel'),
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
        callback: () => this.canvasManager.changeAnnotationZOrder(selectedObject, 'forward'),
      },
      {
        id: 'annotationSendBackward',
        text: this.translocoService.translate('canvas.contextMenu.sendBackward'),
        callback: () => this.canvasManager.changeAnnotationZOrder(selectedObject, 'backward'),
      },
      {
        id: 'annotationSendToBack',
        text: this.translocoService.translate('canvas.contextMenu.sendToBack'),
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
  cssStyle?: string;
  callback: () => void;
  disabled?: boolean;
}
