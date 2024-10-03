import { Injectable } from '@angular/core';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { AnnotationGroupType, DrawingCount } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import {
  CANVAS_CALLBACK_NAME,
  FabricManualCountTakeoffAnnotation,
  MultiPageRunInfo,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { last } from 'lodash';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Config from '../config/config';
import Constants from '../config/constants';
import CallbackInvoker from '../core/callback-invoker';
import { CancelRunCallBackData } from '../core/callback.data';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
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
  protected readonly objectsToSave: FabricManualCountTakeoffAnnotation[] = [];
  private isDraggedPoint = false;
  private additionStarted = false;
  private additionStarts = 0;
  private runStarted = false;

  constructor(
    private annotationStylesApi: AnnotationStylesApi,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private dataSerializer: DataSerializer,
    private decoration: Decoration,
    private objectFactory: ObjectFactory,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    utilities: Utilities
  ) {
    super(sharedGraphicalTakeoffFacade, utilities);
  }

  onMouseUp(event) {
    if (event.e.button !== 0) {
      return;
    }

    if (ActiveTool.tool.continuedRun && !this.runStarted) {
      this.options = this.getContinuedRunValues(ActiveTool.tool.runInfo);
    }

    if (!this.isDraggedPoint) {
      this.options.groupId = ActiveTool.tool.groupId;
      this.runStarted = true;

      if (!this.options.groupId) {
        this.options.groupId = ObjectUtils.generateGuid();
        ActiveTool.tool.groupId = this.options.groupId;
      }

      if (ActiveTool.tool.takeoffId) {
        this.options.counted = true;
        this.options.takeoffId = ActiveTool.tool.takeoffId;
      }

      if (ActiveTool.tool.isAddition && !this.additionStarted) {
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
      this.options.width = 25;
      this.options.height = 25;

      const point = this.objectFactory.buildCircle(
        this.options,
        pCoords.x,
        pCoords.y
      ) as FabricManualCountTakeoffAnnotation;

      if (ActiveTool.tool.continuedRun && this.objectsToSave.length === 0) {
        //update the first point with the continued run info if this is a continued run
        point.multiDrawingLink = {
          linkRevisionId: ActiveTool.tool.runInfo.revisionId,
          linkGroupId: ActiveTool.tool.runInfo.groupId,
          linkDrawingName: ActiveTool.tool.runInfo.drawingName,
          linkPointId: ActiveTool.tool.runInfo.linkPointId,
          thisRevisionId: this.sharedGraphicalTakeoffFacade.loadedDrawingId(),
          thisDrawingName: this.sharedGraphicalTakeoffFacade.loadedDrawingName(),
          allCounts: ActiveTool.tool.runInfo?.drawingCounts,
        };
      }

      this.utilities.setObjectSpecialStyle(point);
      this.canvas.add(point);

      // Temporarily lock created points so that they cannot be selected/moved during the run.
      point.selectable = false;

      const pointText = this.annotationStylesApi.activeStyle().pointText;
      if (pointText && !ActiveTool.tool.isAddition) {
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

      this.objectsToSave.push(point);

      ActiveRun.run = this.objectsToSave;

      CallbackInvoker.invokeNotify(CANVAS_CALLBACK_NAME.getCurrentRunCallBack, {
        currentRun: this.dataSerializer.serializeAllObjects(ActiveRun.run),
      });

      this.canvas.requestRenderAll();
    }

    this.isDraggedPoint = false;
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

  onObjectModified() {
    this.isDraggedPoint = true;
  }

  endRun(args?: { continueRun?: boolean; notify?: boolean }) {
    if (!args) {
      args = {};
    }

    if (this.objectsToSave.length < 1) {
      this.cancelRun({ isExternal: false });
      return;
    }

    // Unlock all points that were locked during the run.
    this.objectsToSave.forEach((obj) => (obj.selectable = true));

    const groupCount = this.annotationQuantityProcessor.getQuantities(this.objectsToSave);
    const drawingCounts = ActiveTool.tool.runInfo?.drawingCounts || [];

    //if continued run from previous page add a drawingCount to the first point
    if (ActiveTool.tool.continuedRun) {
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

      if (ActiveTool.tool.isAddition) {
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

    if (ActiveTool.tool.continuedRun) {
      //update the first point with the continued run calculated length and count if this is a continued run
      this.objectsToSave[0].multiDrawingLink.allCounts = drawingCounts;
      this.objectsToSave[0].supportHover = true;
      if (!args.continueRun) {
        CallbackInvoker.invokeNotify(CANVAS_CALLBACK_NAME.runContinuedSuccessfullyCallBack, {});
      }
    }

    if (args.continueRun) {
      const multiPageId =
        this.objectsToSave[this.objectsToSave.length - 1].multiPageId ??
        this.objectsToSave[this.objectsToSave.length - 1].groupId;

      this.objectsToSave.forEach((obj) => {
        obj.multiPageId = multiPageId;
      });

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

      this.objectsToSave[this.objectsToSave.length - 1].supportHover = true;

      const isNew = ActiveTool.tool.continuedRun ? ActiveTool.tool.runInfo.isNew : !ActiveTool.tool.isAddition;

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

      CallbackInvoker.invokeNotify(CANVAS_CALLBACK_NAME.continueRunCallBack, { runInfo });
    }

    //command came from canvas, need to tell the outside world to save the data
    this.dataSerializer.saveObjects([...this.objectsToSave], {
      isNew: !Boolean(ActiveTool.tool.isAddition),
      unCount: false,
      notify: true,
      context: null,
      runEnded: true,
    });
    this.resetToolState();
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunCallBackData {
    this.runStarted = false;
    this.objectsToSave.forEach((annotation, index) => {
      if (ActiveTool.tool.isAddition && index < this.additionStarts) {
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
      ActiveTool.tool &&
      ActiveTool.tool.name === AnnotationGroupType.manualCountTakeoff &&
      (Config.isValidScale(this.sharedGraphicalTakeoffFacade.loadedDrawingScale()) || methodName === 'cancelRun')
    );
  }

  undoInRun() {
    if (this.objectsToSave.length - 1 < this.additionStarts || this.objectsToSave.length < 1) {
      // Cancel on last undo when adding to run
      const isExternal = !Boolean(ActiveTool.tool.takeoffId);
      this.canvas.fire(Constants.EVENTS.cancelRun, { isExternal });
      return;
    }

    const lastPoint = this.objectsToSave.pop();
    if (lastPoint) {
      this.canvas.remove(lastPoint);
      ObjectUtils.destroy(lastPoint);
      this.options.ordinal = this.options.ordinal - 1;

      this.canvas.requestRenderAll();
      ActiveRun.run = this.objectsToSave;

      CallbackInvoker.invokeNotify(CANVAS_CALLBACK_NAME.getCurrentRunCallBack, {
        currentRun: this.dataSerializer.serializeAllObjects(ActiveRun.run),
      });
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
    this.isDraggedPoint = false;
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
