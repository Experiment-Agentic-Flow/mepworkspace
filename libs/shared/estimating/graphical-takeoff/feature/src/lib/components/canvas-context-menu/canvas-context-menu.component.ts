import { Component, Input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { CanvasSettings } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  AnnotationAddPointProcessor,
  AnnotationDeleteProcessor,
  AnnotationMergeProcessor,
  AnnotationSaveProcessor,
  AnnotationSplitProcessor,
  AutoBranchingManager,
  CanvasManager,
  ContextEventsProcessor,
  ContextInfo,
  ContextProcessor,
  KeyboardEventsHandler,
  PendingSelectionManager,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  FabricAnnotation,
  FabricLengthTakeoffAnnotation,
  FabricPathwayAnnotation,
  FabricTakeoffAnnotation,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MeasurementsApi, MeasurementsFeatures } from '@hcworkspace/shared/estimating/measurements/api';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-canvas-context-menu',
  templateUrl: './canvas-context-menu.component.html',
  styleUrls: ['./canvas-context-menu.component.scss'],
  standalone: false,
})
export class CanvasContextMenuComponent {
  /** HTML selector for the target element where context menu event should be handled. */
  @Input() target: string;

  private canvasSettings: CanvasSettings;
  isIsometric = false;

  constructor(
    private annotationAddPointProcessor: AnnotationAddPointProcessor,
    private annotationDeleteProcessor: AnnotationDeleteProcessor,
    private annotationMergeProcessor: AnnotationMergeProcessor,
    private annotationsApi: AnnotationsApi,
    private annotationSaveProcessor: AnnotationSaveProcessor,
    private annotationSplitProcessor: AnnotationSplitProcessor,
    private autoBranchingManager: AutoBranchingManager,
    private canvasManager: CanvasManager,
    private contextEventsProcessor: ContextEventsProcessor,
    private contextProcessor: ContextProcessor,
    private drawingCompareApi: DrawingCompareApi,
    private drawingsApi: DrawingsApi,
    private sharedUserCompanySettingsApi: SharedUserCompanySettingsApi,
    private keyboardEventsHandler: KeyboardEventsHandler,
    private measurementsApi: MeasurementsApi,
    private measurementsFeatures: MeasurementsFeatures,
    private pendingSelectionManager: PendingSelectionManager,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures,
    private translocoService: TranslocoService
  ) {
    this.sharedUserCompanySettingsApi.canvasSettings$.pipe(takeUntilDestroyed()).subscribe((canvasSettings) => {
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

    // if is started a merge or split annotations operation
    if (this.pendingSelectionManager.anyPendingSelection() || this.sharedGraphicalTakeoffFacade.splitMode()) {
      return;
    }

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
      this.addItem_ConnectToEndpoint(contextInfo);
      this.addItem_setAsEndpoint(contextInfo);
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
      this.addItem_commit(contextInfo);
      this.addItem_multiPageRun(contextInfo);
      this.addItem_toggleAdderOrElevation(contextInfo);
    });
    this.addItemsSection(() => {
      this.addItem_nextInDrawingCompare(contextInfo);
      this.addItem_undoInRun(contextInfo);
      this.addItem_cancel(contextInfo);
    });
  }

  private addItemsSection(addItems: () => void) {
    const itemsLengthBefore = this.items.length;
    addItems();
    if (itemsLengthBefore > 0 && this.items.length > itemsLengthBefore) {
      this.items[itemsLengthBefore - 1].bottomDivider = true;
    }
  }

  private addItem_addToRun(contextInfo: ContextInfo) {
    if (this.contextProcessor.canAddToRun(contextInfo)) {
      this.items.push({
        id: 'addToRunMenuItem',
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.addToRun`),
        callback: () => {
          if (
            contextInfo.selectedObject.groupType === AnnotationGroupType.pathway &&
            contextInfo.selectedObject.type === AnnotationType.line
          ) {
            const { addedPoint } = this.annotationAddPointProcessor.addPointToLine(
              contextInfo.groups[0] as FabricPathwayAnnotation[],
              contextInfo.selectedObject,
              contextInfo.canvasClickPoint
            );
            addedPoint.counted = false;

            // set pending annotation group to be able to select the new added point
            this.annotationSaveProcessor.setPendingAnnotationGroups(contextInfo.groups[0] as FabricAnnotation[]);

            // set selected the new added point to be able to add it to the "Add to run" when activate the tool
            this.sharedGraphicalTakeoffFacade.setSelectedAnnotations([addedPoint.id]);
          }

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
          ? this.translocoService.translate(`${featureScopeName}.contextMenu.excludeFromCount`)
          : this.translocoService.translate(`${featureScopeName}.contextMenu.includeInCount`),
        callback: () => {
          this.annotationsApi.scheduleAnnotationGroupUpdate(contextInfo.selectedObject.groupId, (group) => {
            this.annotationsApi.updateHelper.updateGroup_setCircleCounted(
              group,
              [contextInfo.selectedObject.id],
              !contextInfo.selectedObject.counted
            );
          });
        },
      });
    }
  }

  private addItem_addPoint(contextInfo: ContextInfo) {
    if (this.contextProcessor.canAddPointToLine(contextInfo)) {
      this.items.push({
        id: 'addPointMenuItem',
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.addPoint`),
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
    if (this.sharedGraphicalTakeoffFeatures.mergeSplit() && this.contextProcessor.canSplit(contextInfo)) {
      this.items.push({
        id: 'splitMenuItem',
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.split`),
        callback: () => {
          this.annotationSplitProcessor.splitAnnotationGroup(contextInfo);
        },
      });
    }
  }

  private addItem_merge(contextInfo: ContextInfo) {
    if (this.sharedGraphicalTakeoffFeatures.mergeSplit() && this.contextProcessor.canMerge(contextInfo)) {
      this.items.push({
        id: 'mergeMenuItem',
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.merge`),
        callback: () => {
          this.annotationMergeProcessor.startMerge(contextInfo.selectedObject);
        },
      });
    }
  }

  private addItem_ConnectToEndpoint(contextInfo: ContextInfo) {
    if (!this.contextProcessor.canConnectToEndpoint(contextInfo)) {
      return;
    }

    const endPoints = this.sharedGraphicalTakeoffFacade.endPoints();
    const selectedObjectIds = contextInfo.objects.map((x) => 'id' in x && (x.id as string)).filter((id) => Boolean(id));

    const notSelectedEndPoints = endPoints.filter((ep) => !selectedObjectIds.includes(ep.annotationId));

    const connectToEndpointItem: ContextMenuItem = {
      id: 'connectToEndpoint',
      text: this.translocoService.translate(`${featureScopeName}.contextMenu.connectToEndpoint`),
      callback: () => {},
    };
    if (notSelectedEndPoints.length > 0) {
      const endpointsItems: ContextMenuItem[] = [
        {
          id: 'endpointsSubHeader',
          text: this.translocoService.translate(`${featureScopeName}.contextMenu.submenu.endpoints`),
          disabled: true,
          isHeader: true,
        },
      ];

      const { lastContextMenuPointer } = contextInfo.objects.find((obj) => obj.lastContextMenuPointer);

      endpointsItems.push(
        ...notSelectedEndPoints.map((endPoint) => ({
          id: `connectToEndpoint-${endPoint.annotationId}`,
          text: endPoint.name,
          callback: () => {
            this.autoBranchingManager.connectPointsToEndpoint(
              selectedObjectIds,
              endPoint.annotationId,
              lastContextMenuPointer
            );
          },
        }))
      );

      endpointsItems[endpointsItems.length - 1].bottomDivider = true;

      endpointsItems.push({
        id: 'selectOnDrawing',
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.submenu.selectOnDrawing`),
        iconClass: 'select-icon',
        callback: () => {
          this.sharedGraphicalTakeoffFacade.activateSelectEndpointMode(selectedObjectIds);
        },
      });
      endpointsItems.push({
        id: 'newEndpoint',
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.submenu.newEndpoint`),
        iconClass: 'new-endpoint-icon',
        callback: () => {
          this.sharedGraphicalTakeoffFacade.activateCreateEndpointOnDrawing(selectedObjectIds);
        },
      });

      connectToEndpointItem.items = endpointsItems;
      this.items.push(connectToEndpointItem);
    } else {
      connectToEndpointItem.disabled = true;
      this.items.push(connectToEndpointItem);
    }
  }

  private addItem_setAsEndpoint(contextInfo: ContextInfo) {
    if (this.contextProcessor.canSetAsEndpoint(contextInfo)) {
      this.items.push({
        id: 'setAsEndpointMenuItem',
        text: this.translocoService.translate('sharedGraphicalTakeoffFeature.contextMenu.setAsEndpoint'),
        callback: () => {
          this.sharedGraphicalTakeoffFacade.setShowAddEndpointPopup(true);
        },
      });
    }
  }

  private addItem_copy(contextInfo: ContextInfo) {
    const { visible, disabled } = this.contextProcessor.canCopy(contextInfo);
    if (visible) {
      const copyMenuItem = {
        id: 'copyMenuItem',
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.copy`),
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
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.paste`),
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
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.deleteAnnotation`),
        callback: () => {
          this.annotationDeleteProcessor.deleteActiveObjects();
        },
      });
    }
  }

  private addItem_commit(contextInfo: ContextInfo) {
    if (this.contextProcessor.canCommit(contextInfo)) {
      this.items.push({
        id: 'commitRunMenuItem',
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.commit`),
        disabled:
          this.sharedGraphicalTakeoffFacade.takeoffInProgress()?.isLinkToEstimatingStep &&
          !this.sharedGraphicalTakeoffFacade.canLinkToEstimating(),
        callback: () => this.sharedGraphicalTakeoffFacade.commit(),
      });
    }
  }

  private addItem_multiPageRun(contextInfo: ContextInfo) {
    if (this.sharedGraphicalTakeoffFeatures.multiPage() && this.contextProcessor.canMultiPageRun(contextInfo)) {
      this.items.push({
        id: 'multiPageRunMenuItem',
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.multiPageRun`),
        disabled: this.isIsometric,
        callback: () => this.canvasManager.endRun(true),
      });
    }
  }

  private addItem_toggleAdderOrElevation(contextInfo: ContextInfo) {
    if (
      this.sharedGraphicalTakeoffFeatures.addersElevation() &&
      this.contextProcessor.canToggleAddersAndElevations(contextInfo)
    ) {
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
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.next`),
        disabled: this.contextProcessor.nextDisabledInDrawingCompare(contextInfo),
        callback: () => this.drawingCompareApi.setNextManualAlignStep(),
      });
    }
  }

  private addItem_undoInRun(contextInfo: ContextInfo) {
    if (this.contextProcessor.canUndoInRun(contextInfo)) {
      this.items.push({
        id: 'undoInRunMenuItem',
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.undoInRun`),
        disabled: this.contextProcessor.undoDisabled(contextInfo),
        callback: () => this.sharedGraphicalTakeoffFacade.undoInRun(),
      });
    }
  }

  private addItem_cancel(contextInfo: ContextInfo) {
    if (this.contextProcessor.canCancel(contextInfo)) {
      this.items.push({
        id: 'cancelRunMenuItem',
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.cancel`),
        callback: () => this.sharedGraphicalTakeoffFacade.cancelRun(false),
      });
    }
  }

  private getAdderMenuItemText() {
    if (!this.sharedGraphicalTakeoffFacade.verticalLengthEnabled()) {
      return this.translocoService.translate(`${featureScopeName}.contextMenu.adder.enable`);
    }
    return this.translocoService.translate(`${featureScopeName}.contextMenu.adder.disable`);
  }

  private getElevationMenuItemText() {
    if (!this.sharedGraphicalTakeoffFacade.verticalLengthEnabled()) {
      return this.translocoService.translate(`${featureScopeName}.contextMenu.elevation.enable`);
    }
    return this.translocoService.translate(`${featureScopeName}.contextMenu.elevation.disable`);
  }

  private addItems_findInMeasurementSummary(contextInfo: ContextInfo) {
    if (!this.measurementsFeatures.inAppSummary()) {
      return;
    }

    if (!this.contextProcessor.canFindInMeasurementSummary(contextInfo)) {
      return;
    }

    const selectedObject: FabricTakeoffAnnotation = contextInfo.selectedObject;

    this.items.push({
      id: 'findInMeasurementSummaryMenuItem',
      text: this.translocoService.translate(`${featureScopeName}.contextMenu.findInMeasurementSummary`),
      disabled: !this.measurementsApi.isSummaryOpen(),
      callback: () => {
        this.measurementsApi.findInSummary(
          ('multiPageId' in selectedObject && selectedObject.multiPageId) || selectedObject.groupId
        );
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
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.bringToFront`),
        callback: () => {
          this.annotationsApi.setOrderAndSaveAnnotationGroups([selectedObject.groupId], 'front');
          this.canvasManager.changeAnnotationZOrder(selectedObject, 'front');
        },
      },
      {
        id: 'annotationBringForward',
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.bringForward`),
        callback: () => {
          this.annotationsApi.setOrderAndSaveAnnotationGroups([selectedObject.groupId], 'forward');
          this.canvasManager.changeAnnotationZOrder(selectedObject, 'forward');
        },
      },
      {
        id: 'annotationSendBackward',
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.sendBackward`),
        callback: () => {
          this.annotationsApi.setOrderAndSaveAnnotationGroups([selectedObject.groupId], 'backward');
          this.canvasManager.changeAnnotationZOrder(selectedObject, 'backward');
        },
      },
      {
        id: 'annotationSendToBack',
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.sendToBack`),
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
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.unlock`),
        callback: () => {
          this.annotationsApi.scheduleAnnotationGroupUpdate(selectedObject.groupId, (group) => {
            group.annotations.forEach((annotation) => (annotation.locked = false));
          });
        },
      });
    } else {
      this.items.push({
        id: 'annotationWorkspaceLock',
        text: this.translocoService.translate(`${featureScopeName}.contextMenu.lock`),
        callback: () => {
          this.annotationsApi.scheduleAnnotationGroupUpdate(selectedObject.groupId, (group) => {
            group.annotations.forEach((annotation) => (annotation.locked = true));
          });
        },
      });
    }
  }

  onItemClick(e: { itemData: ContextMenuItem }) {
    e.itemData?.callback?.();
    this.keyboardEventsHandler.toggleListeningToKeyboardEvents(true);
  }
}

export interface ContextMenuItem {
  id: string;
  text: string;
  callback?: () => void;
  bottomDivider?: boolean;
  disabled?: boolean;
  items?: ContextMenuItem[];
  isHeader?: boolean;
  iconClass?: string;
}
