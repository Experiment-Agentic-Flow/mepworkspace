import { inject, Injectable } from '@angular/core';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { ActionType, AnnotationGroupType, DrawingCount } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  FabricManualCountTakeoffAnnotation,
  ManualCountTakeoffAnnotationTool,
  MultiPageRunInfo,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { cloneDeep, last } from 'lodash';
import Config from '../config/config';
import Constants from '../config/constants';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import Decoration from '../core/decoration';
import { FabricAnnotationConverter } from '../core/fabric-annotation-converter';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import WorkspaceUtil from '../core/utilities.workspace';
import { FabricAnnotationUtils } from '../utils/fabric-annotation-utils';
import { CanvasToolHandler } from './tool.handler';

/**
 *  Creates a collection of points used to count items on the canvas.
 *
 *  This is used for the Count takeoff workflow. Each click creates a new circle the quantity of which is used to update the audit trail entry.
 */
@Injectable({
  providedIn: 'root',
})
export class ManualCountTakeoffAnnotationToolHandler extends CanvasToolHandler {
  private readonly annotationQuantityProcessor = inject(AnnotationQuantityProcessor);
  private readonly annotationsApi = inject(AnnotationsApi);
  private readonly annotationSaveProcessor = inject(AnnotationSaveProcessor);
  private readonly annotationStylesApi = inject(AnnotationStylesApi);
  private readonly decoration: Decoration = inject(Decoration);
  private readonly drawingsApi: DrawingsApi = inject(DrawingsApi);
  private readonly fabricAnnotationConverter = inject(FabricAnnotationConverter);
  private readonly fabricAnnotationUtils = inject(FabricAnnotationUtils);
  private readonly objectFactory = inject(ObjectFactory);
  private readonly utilities = inject(Utilities);
  private readonly workspaceUtil = inject(WorkspaceUtil);

  protected readonly objectsToSave: FabricManualCountTakeoffAnnotation[] = [];
  private additionStarted = false;
  private additionStarts = 0;
  private runStarted = false;

  onMouseUp(event) {
    if (event.e.button !== 0) {
      return;
    }

    const tool = this.sharedGraphicalTakeoffFacade.canvasTool() as ManualCountTakeoffAnnotationTool;

    const multiPageRunInfo = this.sharedGraphicalTakeoffFacade.multiPageRunInfo();
    const continuedRun = multiPageRunInfo?.groupType === AnnotationGroupType.manualCountTakeoff;

    if (continuedRun && !this.runStarted) {
      this.options = this.getContinuedRunValues(multiPageRunInfo);
    }

    this.runStarted = true;

    this.options.groupId ||= tool.addToGroupId || ObjectUtils.generateGuid();

    const takeoffInProgress = this.sharedGraphicalTakeoffFacade.takeoffInProgress();
    const takeoffId =
      takeoffInProgress?.annotationGroupType === AnnotationGroupType.manualCountTakeoff
        ? takeoffInProgress.takeoffId
        : null;

    if (takeoffId) {
      this.options.counted = true;
      this.options.takeoffId = takeoffId;
    }

    if (tool.addToGroupId && !this.additionStarted) {
      const group = Selector.getObjectGroup(this.options.groupId) as FabricManualCountTakeoffAnnotation[];

      this.additionStarts = group.length;
      const lastPoint = last(group);
      Object.assign(this.options, this.getAdditionOptions(lastPoint));
      this.options.counted = true;

      for (var i = 0; i < group.length; i++) {
        this.objectsToSave.push(group[i]);
      }
      this.additionStarted = true;
    }

    let pCoords: { x: number; y: number };

    if (this.objectsToSave.length > 0 && PolarUtils.polarCountEnabled) {
      const previousPoint = this.objectsToSave[this.objectsToSave.length - 1];
      pCoords = PolarUtils.getPointerOrPolarCoords(event.e, previousPoint.left, previousPoint.top);
    } else {
      pCoords = this.canvas.getPointer(event.e);
    }

    this.options.ordinal = this.options.ordinal + 1;

    const point = this.objectFactory.buildCircle(
      this.options,
      pCoords.x,
      pCoords.y
    ) as FabricManualCountTakeoffAnnotation;

    if (continuedRun && this.objectsToSave.length === 0) {
      //update the first point with the continued run info if this is a continued run
      point.multiDrawingLink = {
        linkRevisionId: multiPageRunInfo.revisionId,
        linkGroupId: multiPageRunInfo.groupId,
        linkDrawingName: multiPageRunInfo.drawingName,
        linkPointId: multiPageRunInfo.linkPointId,
        thisRevisionId: this.sharedGraphicalTakeoffFacade.loadedDrawingId(),
        thisDrawingName: this.sharedGraphicalTakeoffFacade.loadedDrawingName(),
        allCounts: multiPageRunInfo.drawingCounts,
      };
    }

    this.utilities.setObjectSpecialStyle(point);
    this.canvas.add(point);

    // Temporarily lock created points so that they cannot be selected/moved during the run.
    point.selectable = false;

    const pointText = this.annotationStylesApi.activeStyle().pointText;
    if (pointText && !tool.addToGroupId) {
      point.pointText = pointText;
    }

    if (point.pointText) {
      const pointTextDecoration = Decoration.drawText(point.pointText, { position: 'top-right' });
      this.decoration.attach(point, pointTextDecoration, Config.showPointText);
      if ('decorations' in point) {
        point.updateDecorations(false);
        point.showDecorations(Config.showPointText);
      }
    }

    const { workspaceId } = this.workspaceUtil.getDetailScale(point);
    point.workspaceId = workspaceId;

    this.objectsToSave.push(point);
    this.setCurrentAnnotationGroup();

    this.canvas.requestRenderAll();

    if (this.sharedGraphicalTakeoffFacade.isCreatingNewEndpointOnDrawing()) {
      const lastPoint = this.objectsToSave[this.objectsToSave.length - 1];

      this.endRun({ continueRun: false, notify: true });

      this.sharedGraphicalTakeoffFacade.deactivateCreateNewEndpointMode();

      this.sharedGraphicalTakeoffFacade.selectAnnotationsByMeasurementIdsOnDrawing(
        [lastPoint.groupId],
        this.drawingsApi.selectedDrawing().id,
        false
      );

      this.sharedGraphicalTakeoffFacade.setShowAddEndpointPopup(true);
    }
  }

  private getAdditionOptions(lastPoint: FabricManualCountTakeoffAnnotation) {
    return {
      baseFill: lastPoint.baseFill,
      baseStroke: lastPoint.baseStroke,
      baseVertexStroke: lastPoint.baseVertexStroke,
      circleStyle: lastPoint.circleStyle,
      customDescription: lastPoint.customDescription,
      sourceName: lastPoint.sourceName,
      description: lastPoint.description,
      fill: lastPoint.fill as string,
      layerId: lastPoint.layerId,
      locked: Boolean(lastPoint.locked),
      multiPageId: lastPoint.multiPageId,
      opacity: lastPoint.opacity,
      ordinal: lastPoint.ordinal,
      pointText: lastPoint.pointText || '',
      pointTextBackground: lastPoint.pointTextBackground,
      pointTextColor: lastPoint.pointTextColor,
      radius: lastPoint.radius,
      stroke: lastPoint.stroke,
      strokeWidth: lastPoint.strokeWidth,
      styleId: lastPoint.styleId,
      symbolPointId: lastPoint.symbolPointId,
      takeoffId: lastPoint.takeoffId,
      vertexStroke: lastPoint.stroke,
    };
  }

  onKeyDown(event) {
    if (event.which === Constants.KEY_CODES.Enter) {
      this.endRun({});
    }
  }

  private setCurrentAnnotationGroup() {
    const objects = this.canEndRun() ? this.objectsToSave : [];
    this.fabricAnnotationUtils.setCurrentAnnotationGroup(objects);
  }

  private canEndRun() {
    return this.objectsToSave.length > 0;
  }

  endRun(args?: { continueRun?: boolean; notify?: boolean }) {
    if (!this.canEndRun()) {
      this.cancelRun({ isExternal: false });
      return;
    }

    args ||= {};

    const tool = this.sharedGraphicalTakeoffFacade.canvasTool() as ManualCountTakeoffAnnotationTool;

    // Unlock all points that were locked during the run.
    this.objectsToSave.forEach((obj) => (obj.selectable = true));

    const multiPageRunInfo = this.sharedGraphicalTakeoffFacade.multiPageRunInfo();
    const continuedRun = multiPageRunInfo?.groupType === AnnotationGroupType.manualCountTakeoff;

    const annotationGroup = this.fabricAnnotationConverter.toAnnotationGroups(this.objectsToSave)[0];
    const groupCount = this.annotationQuantityProcessor.getIndividualGroupQuantities(annotationGroup);

    const drawingCounts = (continuedRun && cloneDeep(multiPageRunInfo.drawingCounts)) || [];

    //if continued run from previous page add a drawingCount to the first point
    if (continuedRun) {
      const drawingCount = {
        revisionId: this.sharedGraphicalTakeoffFacade.loadedDrawingId(),
        drawingName: this.sharedGraphicalTakeoffFacade.loadedDrawingName(),
        linkPointId: this.objectsToSave[0].id,
        groupId: this.options.groupId,
        length: groupCount.countedLength,
        count: groupCount.countedCount,
        segment: groupCount.countedSegments,
      };
      drawingCounts.push(drawingCount);
    }

    //if continuing run to another page add drawing count to last point
    if (args.continueRun) {
      const drawingCount2 = {
        revisionId: this.sharedGraphicalTakeoffFacade.loadedDrawingId(),
        drawingName: this.sharedGraphicalTakeoffFacade.loadedDrawingName(),
        linkPointId: this.objectsToSave[this.objectsToSave.length - 1].id,
        groupId: this.options.groupId,
        length: groupCount.countedLength,
        count: groupCount.countedCount,
        segment: groupCount.countedSegments,
      };
      drawingCounts.push(drawingCount2);

      if (tool.addToGroupId) {
        const firstPointAllCounts = this.objectsToSave[0].multiDrawingLink?.allCounts;
        if (firstPointAllCounts) {
          firstPointAllCounts.forEach((firstPointCount: DrawingCount) => {
            const addedCount = drawingCounts.find((dc) => dc.linkPointId === firstPointCount.linkPointId);

            if (!addedCount) {
              drawingCounts.push(firstPointCount);
            }
          });
        }
      }
    }

    if (continuedRun) {
      //update the first point with the continued run calculated length and count if this is a continued run
      this.objectsToSave[0].multiDrawingLink.allCounts = drawingCounts;
      this.objectsToSave[0].supportHover = true;
    }

    if (args.continueRun) {
      const multiPageId =
        this.objectsToSave[this.objectsToSave.length - 1].multiPageId ??
        this.objectsToSave[this.objectsToSave.length - 1].groupId;

      this.objectsToSave.forEach((obj) => {
        obj.multiPageId = multiPageId;
      });

      const hasMultiDrawingLink = this.objectsToSave[this.objectsToSave.length - 1].multiDrawingLink !== undefined;

      if (hasMultiDrawingLink) {
        this.objectsToSave[this.objectsToSave.length - 1].multiDrawingLink.allCounts = drawingCounts;
      } else {
        //add multiDrawingLink to last circle in the run
        this.objectsToSave[this.objectsToSave.length - 1].multiDrawingLink = {
          linkRevisionId: 'PENDING',
          linkDrawingName: 'PENDING',
          linkPointId: 'PENDING',
          linkGroupId: 'PENDING',
          thisRevisionId: this.sharedGraphicalTakeoffFacade.loadedDrawingId(),
          thisDrawingName: this.sharedGraphicalTakeoffFacade.loadedDrawingName(),
          allCounts: drawingCounts,
        };
      }

      this.objectsToSave[this.objectsToSave.length - 1].supportHover = true;

      const isNew = continuedRun ? multiPageRunInfo.isNew : !tool.addToGroupId;

      const lastCircle = this.objectsToSave[this.objectsToSave.length - 1];
      const runInfo: MultiPageRunInfo = {
        isNew,
        revisionId: this.sharedGraphicalTakeoffFacade.loadedDrawingId(),
        drawingName: this.sharedGraphicalTakeoffFacade.loadedDrawingName(),
        drawingCounts,
        groupId: lastCircle.groupId,
        groupType: lastCircle.groupType,
        linkPointId: lastCircle.id,
        multiPageId,
        additionOptions: this.getAdditionOptions(lastCircle),
      };

      this.sharedGraphicalTakeoffFacade.setMultiPageRunInfo(runInfo);
    }

    const objectsToSave = [...this.objectsToSave];
    this.utilities.moveObjectsToMainCanvas(objectsToSave);

    if (this.sharedGraphicalTakeoffFacade.multiPageRunInfo()) {
      const groupsToSave = this.fabricAnnotationConverter.toAnnotationGroups(objectsToSave);

      this.annotationsApi.setPendingAnnotationGroups(groupsToSave);

      if (!args.continueRun) {
        this.annotationsApi.commitPendingAnnotationGroupsByMultiPageId(
          this.sharedGraphicalTakeoffFacade.multiPageRunInfo().multiPageId
        );
        this.sharedGraphicalTakeoffFacade.clearMultiPageRunInfo();
      }
    } else {
      this.annotationSaveProcessor.saveAnnotationObjects(objectsToSave, {
        actionType: tool.addToGroupId ? ActionType.addToRun : ActionType.createGroup,
      });
    }

    this.resetToolState();
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    this.runStarted = false;

    const tool = this.sharedGraphicalTakeoffFacade.canvasTool() as ManualCountTakeoffAnnotationTool;
    this.objectsToSave.forEach((annotation, index) => {
      if (tool.addToGroupId && index < this.additionStarts) {
        //if addition don't erase the last point
      } else {
        ObjectUtils.destroy(annotation);
      }
    });

    this.canvas.requestRenderAll();

    const data = {
      isExternal: args.isExternal,
      groupId: this.options.groupId,
    };

    this.resetToolState();

    return data;
  }

  isActive(methodName?: keyof CanvasToolHandler): boolean {
    return (
      super.isActive() &&
      this.sharedGraphicalTakeoffFacade.canvasTool()?.name === AnnotationGroupType.manualCountTakeoff &&
      (Config.isValidScale(this.sharedGraphicalTakeoffFacade.loadedDrawingScale()) || methodName === 'cancelRun')
    );
  }

  undoInRun() {
    if (this.objectsToSave.length - 1 < this.additionStarts || this.objectsToSave.length < 1) {
      // Cancel on last undo when adding to run
      this.canvas.fire(Constants.EVENTS.cancelRun, { isExternal: false });
      return;
    }

    const lastPoint = this.objectsToSave.pop();
    if (lastPoint) {
      this.canvas.remove(lastPoint);
      ObjectUtils.destroy(lastPoint);
      this.options.ordinal = this.options.ordinal - 1;

      this.canvas.requestRenderAll();

      this.setCurrentAnnotationGroup();
    }
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationGroupType.manualCountTakeoff,
      ordinal: 0,
      counted: true,
      locked: false,
      decorationText: null,
      takeoffId: null,
      pointText: null,
    };
  }

  protected resetToolState() {
    this.objectsToSave.length = 0;
    this.additionStarted = false;
    this.additionStarts = 0;
    this.runStarted = false;

    super.resetToolState();
  }

  private getContinuedRunValues(runInfo: MultiPageRunInfo) {
    const continuedRunOptions = {
      ...runInfo.additionOptions,
      groupType: runInfo.groupType,
      ordinal: 0,
      counted: true,
      detailScaleMultiplier: null,
      workspaceId: '',
      elevation: 0,
      multiPageId: runInfo.multiPageId,
    };
    return continuedRunOptions;
  }
}
