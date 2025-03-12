import { Component, computed, Input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import {
  AnnotationAddPointProcessor,
  AnnotationDeleteProcessor,
  AnnotationMergeProcessor,
  AnnotationSplitProcessor,
  CanvasManager,
  ContextEventsProcessor,
  ContextInfo,
  ContextProcessor,
  KeyboardEventsHandler,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  FabricLengthTakeoffAnnotation,
  FabricTakeoffAnnotation,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MeasurementsApi } from '@hcworkspace/shared/estimating/measurements/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest } from 'rxjs';
import { FeatureFlags } from '../../../../../graphical-takeoff-flags';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-canvas-context-menu',
  templateUrl: './canvas-context-menu.component.html',
  styleUrls: ['./canvas-context-menu.component.scss'],
  standalone: false
})
export class CanvasContextMenuComponent {
  /** HTML selector for the target element where context menu event should be handled. */
  @Input() target: string;

  private BORDER_BOTTOM_STYLE = 'border-bottom: 1px solid #C4C4C4;';
  private useMergeSplitAnnotationsFeature = false;
  private isAddersAndElevationsEnabled = false;
  private isMultiPageRunsEnabled = false;
  private canvasSettings: CanvasSettings;
  isIsometric = false;

  private readonly enableInAppMeasurementSummary = computed(
    () =>
      this.featureFlagsApi.getFlagStatus(FeatureFlags.LC_InAppMeasurementSummary)() &&
      !this.featureFlagsApi.getFlagStatus(FeatureFlags.LC_3dQuantityTakeoff)()
  );

  constructor(
    private annotationAddPointProcessor: AnnotationAddPointProcessor,
    private annotationDeleteProcessor: AnnotationDeleteProcessor,
    private annotationMergeProcessor: AnnotationMergeProcessor,
    private annotationsApi: AnnotationsApi,
    private annotationSplitProcessor: AnnotationSplitProcessor,
    private canvasManager: CanvasManager,
    private contextEventsProcessor: ContextEventsProcessor,
    private contextProcessor: ContextProcessor,
    private drawingCompareApi: DrawingCompareApi,
    private drawingsApi: DrawingsApi,
    private featureFlagsApi: FeatureFlagsApi,
    private keyboardEventsHandler: KeyboardEventsHandler,
    private measurementsApi: MeasurementsApi,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {
    combineLatest([
      this.stateService.enableMergeSplitAnnotations$,
      this.stateService.enableAddersElevation$,
      this.stateService.enableMultiPageRuns$,
      this.stateService.canvasSettings$,
    ])
      .pipe(takeUntilDestroyed())
      .subscribe(([enableMergeSplit, enableAddersElevation, enableMultiPageRuns, canvasSettings]) => {
        this.useMergeSplitAnnotationsFeature = enableMergeSplit;
        this.isAddersAndElevationsEnabled = enableAddersElevation;
        this.isMultiPageRunsEnabled = enableMultiPageRuns;
        this.canvasSettings = canvasSettings;
      });

    this.drawingsApi.activeDrawingScale$.pipe(takeUntilDestroyed()).subscribe((activeDrawingScale) => {
      this.isIsometric = activeDrawingScale && activeDrawingScale.scaleType === ScaleType.NoScale;
    });
  }

  readonly items: ContextMenuItem[] = [];

  onShowing(e: { jQEvent?: MouseEvent; cancel?: boolean }) {
    const mouseEvent = e?.jQEvent;
    if (!mouseEvent) {
      return;
    }

    this.items.length = 0;
    const contextInfo = this.contextEventsProcessor.onContextMenu(mouseEvent);
    if (!contextInfo) {
      return;
    }

    this.addItemsSection(() => {
      this.addItem_addToRun(contextInfo);
      this.addItem_toggleIncludeInCount(contextInfo);
      this.addItem_addPoint(contextInfo);
      this.addItem_split(contextInfo);
      this.addItem_merge(contextInfo);
    });
    this.addItemsSection(() => {
      this.addItem_copy(contextInfo);
      this.addItem_paste(contextInfo);
      this.addItem_delete(contextInfo);
    });
    this.addItemsSection(() => {
      this.addItems_findInMeasurementSummary(contextInfo);
    });
    this.addItemsSection(() => {
      this.addItems_annotationOrder(contextInfo);
    });
    this.addItemsSection(() => {
      this.addItem_lock(contextInfo);
    });

    this.addItemsSection(() => {
      this.addItem_linkToEstimating(contextInfo);
      this.addItem_cancelLinkToEstimating(contextInfo);
    });

    this.addItemsSection(() => {
      this.addItem_commitRun(contextInfo);
      this.addItem_multiPageRun(contextInfo);
      this.addItem_toggleAdderOrElevation(contextInfo);
    });
    this.addItemsSection(() => {
      this.addItem_nextInDrawingCompare(contextInfo);
      this.addItem_undoInRun(contextInfo);
      this.addItem_cancelRun(contextInfo);
    });
  }

  private addItemsSection(addItems: () => void) {
    const itemsLengthBefore = this.items.length;
    addItems();
    if (itemsLengthBefore > 0 && this.items.length > itemsLengthBefore) {
      this.items[itemsLengthBefore - 1].cssStyle = this.BORDER_BOTTOM_STYLE;
    }
  }

  private addItem_addToRun(contextInfo: ContextInfo) {
    if (this.contextProcessor.canAddToRun(contextInfo)) {
      this.items.push({
        id: 'addToRunMenuItem',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.addToRun'),
        callback: () => {
          this.sharedGraphicalTakeoffFacade.activateAddToRunTool();
        },
      });
    }
  }

  private addItem_toggleIncludeInCount(contextInfo: ContextInfo) {
    if (this.contextProcessor.canToggleIncludeInCount(contextInfo)) {
      this.items.push({
        id: 'includeInCountMenuItem',
        text: contextInfo.selectedObject.counted
          ? this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.excludeFromCount')
          : this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.includeInCount'),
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
  }

  private addItem_addPoint(contextInfo: ContextInfo) {
    if (this.contextProcessor.canAddPointToLine(contextInfo)) {
      this.items.push({
        id: 'addPointMenuItem',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.addPoint'),
        callback: () => {
          const group = contextInfo.groups[0] as FabricLengthTakeoffAnnotation[];
          this.annotationAddPointProcessor.addPointToLineAndSave(
            group,
            contextInfo.selectedObject,
            contextInfo.canvasClickPoint
          );
        },
      });
    }
  }

  private addItem_split(contextInfo: ContextInfo) {
    if (this.useMergeSplitAnnotationsFeature && this.contextProcessor.canSplit(contextInfo)) {
      this.items.push({
        id: 'splitMenuItem',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.split'),
        callback: () => {
          this.annotationSplitProcessor.splitAnnotationGroup(contextInfo);
        },
      });
    }
  }

  private addItem_merge(contextInfo: ContextInfo) {
    if (this.useMergeSplitAnnotationsFeature && this.contextProcessor.canMerge(contextInfo)) {
      this.items.push({
        id: 'mergeMenuItem',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.merge'),
        callback: () => {
          this.annotationMergeProcessor.startMerge(contextInfo.selectedObject);
        },
      });
    }
  }

  private addItem_copy(contextInfo: ContextInfo) {
    const { visible, disabled } = this.contextProcessor.canCopy(contextInfo);
    if (visible) {
      const copyMenuItem = {
        id: 'copyMenuItem',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.copy'),
        disabled,
        callback: () => {
          this.sharedGraphicalTakeoffFacade.copy();
        },
      };

      this.items.push(copyMenuItem);
    }
  }

  private addItem_paste(contextInfo: ContextInfo) {
    if (this.contextProcessor.canPaste(contextInfo)) {
      this.items.push({
        id: 'pasteMenuItem',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.paste'),
        callback: () => {
          this.sharedGraphicalTakeoffFacade.paste();
        },
      });
    }
  }

  private addItem_delete(contextInfo: ContextInfo) {
    if (this.contextProcessor.canDelete(contextInfo)) {
      this.items.push({
        id: 'deleteAnnotationMenuItem',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.deleteAnnotation'),
        callback: () => {
          this.annotationDeleteProcessor.deleteActiveObjects();
        },
      });
    }
  }

  private addItem_linkToEstimating(contextInfo: ContextInfo) {
    if (this.contextProcessor.canLinkToEstimating(contextInfo)) {
      this.items.push({
        id: 'contextLinkToEstimating',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.linkToEstimating'),
        callback: () => {
          this.canvasManager.clearSelection();
          this.stateService.linkAnnotationGroup(
            contextInfo.selectedObject.groupId,
            this.sharedGraphicalTakeoffFacade.takeoffInProgress().takeoffId
          );
        },
      });
    }
  }

  private addItem_cancelLinkToEstimating(contextInfo: ContextInfo) {
    if (this.contextProcessor.canCancelLinkToEstimating(contextInfo)) {
      this.items.push({
        id: 'cancelLinkToEstimating',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.cancel'),
        callback: () => {
          this.canvasManager.cancelLinkToEstimatingStep();
        },
      });
    }
  }

  private addItem_commitRun(contextInfo: ContextInfo) {
    if (this.contextProcessor.canEndRun(contextInfo)) {
      this.items.push({
        id: 'commitRunMenuItem',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.commit'),
        callback: () => this.canvasManager.endRun(false),
      });
    }
  }

  private addItem_multiPageRun(contextInfo: ContextInfo) {
    if (this.isMultiPageRunsEnabled && this.contextProcessor.canMultiPageRun(contextInfo)) {
      this.items.push({
        id: 'multiPageRunMenuItem',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.multiPageRun'),
        disabled: this.isIsometric,
        callback: () => this.canvasManager.endRun(true),
      });
    }
  }

  private addItem_toggleAdderOrElevation(contextInfo: ContextInfo) {
    if (this.isAddersAndElevationsEnabled && this.contextProcessor.canToggleAddersAndElevations(contextInfo)) {
      if (this.canvasSettings.verticalLength === 'Adder') {
        this.items.push({
          id: 'toggleAddersMenuItem',
          text: this.getAdderMenuItemText(),
          disabled: this.isIsometric,
          callback: () => this.sharedGraphicalTakeoffFacade.toggleAddersAndElevations(),
        });
      } else if (this.canvasSettings.verticalLength === 'Elevation') {
        this.items.push({
          id: 'toggleElevationMenuItem',
          text: this.getElevationMenuItemText(),
          disabled: this.isIsometric,
          callback: () => this.sharedGraphicalTakeoffFacade.toggleAddersAndElevations(),
        });
      }
    }
  }

  private addItem_nextInDrawingCompare(contextInfo: ContextInfo) {
    if (this.contextProcessor.canNextInDrawingCompare(contextInfo)) {
      this.items.push({
        id: 'nextInDrawingCompareMenuItem',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.next'),
        disabled: this.contextProcessor.nextDisabledInDrawingCompare(contextInfo),
        callback: () => this.drawingCompareApi.setNextManualAlignStep(),
      });
    }
  }

  private addItem_undoInRun(contextInfo: ContextInfo) {
    if (this.contextProcessor.canUndoInRun(contextInfo)) {
      this.items.push({
        id: 'undoInRunMenuItem',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.undoInRun'),
        disabled: this.contextProcessor.undoDisabled(contextInfo),
        callback: () => this.sharedGraphicalTakeoffFacade.undoInRun(),
      });
    }
  }

  private addItem_cancelRun(contextInfo: ContextInfo) {
    if (this.contextProcessor.canCancelRun(contextInfo)) {
      this.items.push({
        id: 'cancelRunMenuItem',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.cancel'),
        callback: () => this.canvasManager.cancelRun(false),
      });
    }
  }

  private getAdderMenuItemText() {
    if (!this.sharedGraphicalTakeoffFacade.verticalLengthEnabled()) {
      return this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.adder.enable');
    }
    return this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.adder.disable');
  }

  private getElevationMenuItemText() {
    if (!this.sharedGraphicalTakeoffFacade.verticalLengthEnabled()) {
      return this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.elevation.enable');
    }
    return this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.elevation.disable');
  }

  private addItems_findInMeasurementSummary(contextInfo: ContextInfo) {
    if (!this.enableInAppMeasurementSummary()) {
      return;
    }

    if (!this.contextProcessor.canFindInMeasurementSummary(contextInfo)) {
      return;
    }

    const selectedObject: FabricTakeoffAnnotation = contextInfo.selectedObject;

    this.items.push({
      id: 'findInMeasurementSummaryMenuItem',
      text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.findInMeasurementSummary'),
      disabled: !this.measurementsApi.isSummaryOpen(),
      callback: () => {
        this.measurementsApi.findInSummary(selectedObject.multiPageId || selectedObject.groupId);
      },
    });
  }

  private addItems_annotationOrder(contextInfo: ContextInfo) {
    if (!this.contextProcessor.canChangeZOrder(contextInfo)) {
      return;
    }

    const { selectedObject } = contextInfo;
    this.items.push(
      {
        id: 'annotationBringToFront',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.bringToFront'),
        callback: () => {
          this.annotationsApi.setOrderAndSaveAnnotationGroups([selectedObject.groupId], 'front');
          this.canvasManager.changeAnnotationZOrder(selectedObject, 'front');
        },
      },
      {
        id: 'annotationBringForward',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.bringForward'),
        callback: () => {
          this.annotationsApi.setOrderAndSaveAnnotationGroups([selectedObject.groupId], 'forward');
          this.canvasManager.changeAnnotationZOrder(selectedObject, 'forward');
        },
      },
      {
        id: 'annotationSendBackward',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.sendBackward'),
        callback: () => {
          this.annotationsApi.setOrderAndSaveAnnotationGroups([selectedObject.groupId], 'backward');
          this.canvasManager.changeAnnotationZOrder(selectedObject, 'backward');
        },
      },
      {
        id: 'annotationSendToBack',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.sendToBack'),
        callback: () => {
          this.annotationsApi.setOrderAndSaveAnnotationGroups([selectedObject.groupId], 'back');
          this.canvasManager.changeAnnotationZOrder(selectedObject, 'back');
        },
      }
    );
  }

  private addItem_lock(contextInfo: ContextInfo) {
    if (!this.contextProcessor.canToggleLock(contextInfo)) {
      return;
    }

    const { selectedObject, groups } = contextInfo;

    if (selectedObject.locked) {
      this.items.push({
        id: 'annotationWorkspaceUnlock',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.unlock'),
        callback: () => {
          this.canvasManager.updateLockAndSaveGroups(groups, false);
        },
      });
    } else {
      this.items.push({
        id: 'annotationWorkspaceLock',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.lock'),
        callback: () => {
          this.canvasManager.updateLockAndSaveGroups(groups, true);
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
