import { CANVAS_CALLBACK_NAME, MultiPageRunInfo } from '@hcworkspace/shared/canvas-framework/model';
import { DrawingCount } from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationQuantityProcessor,
  AnnotationsConstants,
  ObjectUtils,
} from '@hcworkspace/shared/estimating/annotations/util';
import last from 'lodash/last';
import sortBy from 'lodash/sortBy';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import Config from '../config/config';
import Constants, { MODES } from '../config/constants';
import CallbackInvoker, { CancelRunCallBackData } from '../core/callback-invoker';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { PolarUtils } from '../core/utilities.polar';
import { AnnotationTool } from './tool.annotation';

/**
 *  Creates a collection of points used to count items on the canvas.
 *
 *  Primary use is for the Count takeoff workflow. Each click creates a new circle the quantity of which is used to update the audit trail entry.
 */
export default class PointGroupTool extends AnnotationTool {
  protected readonly objectsToSave: any[] = [];
  private isDraggedPoint = false;
  private additionStarted = false;
  private additionStarts = 0;
  private runStarted = false;

  constructor(
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private dataSerializer: DataSerializer,
    private utilities: Utilities,
    private decoration: Decoration
  ) {
    super();
  }

  onMouseUp(event) {
    if (event.e.button !== 0 || ActiveMode.mode.name === MODES.pan) {
      return;
    }

    if (ActiveTool.tool.continuedRun && !this.runStarted) {
      this.options = this.setContinuedRunValues(ActiveTool.tool.runInfo);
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
        this.options.takeoffItem = ActiveTool.tool.takeoffItem;
      }

      if (ActiveTool.tool.isAddition && !this.additionStarted) {
        let group = Selector.getObjectGroup(this.options.groupId);
        group = sortBy(group, 'ordinal');
        this.additionStarts = group.length;
        const lastPoint = last(group);
        this.setAdditionOptions(lastPoint);
        ActiveTool.tool.activeSymbolPath = lastPoint.svgPath;
        ActiveTool.tool.svgWidth = lastPoint.width;
        ActiveTool.tool.svgHeight = lastPoint.height;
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

      const point = ObjectFactory.buildCircle(this.options, pCoords.x, pCoords.y) as any;

      if (ActiveTool.tool.continuedRun && this.objectsToSave.length === 0) {
        //update the first point with the continued run info if this is a continued run
        point.multiDrawingLink = {
          linkRevisionId: ActiveTool.tool.runInfo.revisionId,
          linkGroupId: ActiveTool.tool.runInfo.groupId,
          linkDrawingName: ActiveTool.tool.runInfo.drawingName,
          linkPointId: ActiveTool.tool.runInfo.linkPointId,
          thisRevisionId: ActiveCanvas.drawingId,
          thisDrawingName: ActiveCanvas.drawingName,
          allCounts: ActiveTool.tool.runInfo?.drawingCounts,
        };
      }

      this.utilities.setObjectSpecialStyle(point);
      this.canvas.add(point);

      // Temporarily lock created points so that they cannot be selected/moved during the run.
      point.selectable = false;

      if (!ActiveTool.tool.isAddition && ActiveTool.properties.pointText) {
        point.pointText = ActiveTool.properties.pointText;
      }

      if (point.pointText) {
        const pointText = Decoration.drawText(point.pointText, <any>{ position: 'top-right' });
        this.decoration.attach(point, pointText, Config.showPointText);
        point.updateDecorations(false);
        point.showDecorations(Config.showPointText);
      }

      this.objectsToSave.push(point);

      ActiveRun.run = this.objectsToSave;

      CallbackInvoker.invoke({
        name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
        type: 'notify',
        data: { currentRun: this.dataSerializer.serializeAllObjects(ActiveRun.run) },
      });

      this.canvas.requestRenderAll();
    }

    this.isDraggedPoint = false;
  }

  private setAdditionOptions(lastPoint) {
    this.options.baseFill = lastPoint.baseFill;
    this.options.baseStroke = lastPoint.baseStroke;
    this.options.baseVertexStroke = lastPoint.baseVertexStroke;
    this.options.circleStyle = lastPoint.circleStyle;
    this.options.customDescription = lastPoint.customDescription;
    this.options.description = lastPoint.description;
    this.options.fill = lastPoint.fill;
    this.options.jobId = lastPoint.jobId;
    this.options.jobName = lastPoint.jobName;
    this.options.layerId = lastPoint.layerId;
    this.options.multiPageId = lastPoint.multiPageId;
    this.options.opacity = lastPoint.opacity;
    this.options.ordinal = lastPoint.ordinal;
    this.options.pointText = lastPoint.pointText || '';
    this.options.radius = lastPoint.radius;
    this.options.stroke = lastPoint.stroke;
    this.options.strokeWidth = lastPoint.strokeWidth;
    this.options.styleId = lastPoint.styleId;
    this.options.symbolPointId = lastPoint.symbolPointId;
    this.options.takeoffId = lastPoint.takeoffId;
    this.options.takeoffItem = lastPoint.takeoffItem;
    this.options.vertexStroke = lastPoint.stroke;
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
        revisionId: ActiveCanvas.drawingId,
        drawingName: ActiveCanvas.drawingName,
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
        revisionId: ActiveCanvas.drawingId,
        drawingName: ActiveCanvas.drawingName,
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
        CallbackInvoker.invoke({ name: 'runContinuedSuccessfullyCallBack', type: 'notify', data: {} });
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
        thisRevisionId: ActiveCanvas.drawingId,
        thisDrawingName: ActiveCanvas.drawingName,
        allCounts: drawingCounts,
      };

      this.objectsToSave[this.objectsToSave.length - 1].supportHover = true;

      const isNew = ActiveTool.tool.continuedRun ? ActiveTool.tool.runInfo.isNew : !ActiveTool.tool.isAddition;

      const runInfo: MultiPageRunInfo = {
        isNew,
        revisionId: ActiveCanvas.drawingId,
        drawingName: ActiveCanvas.drawingName,
        drawingCounts,
        groupId: this.objectsToSave[this.objectsToSave.length - 1].groupId,
        groupType: this.objectsToSave[this.objectsToSave.length - 1].groupType,
        linkPointId: this.objectsToSave[this.objectsToSave.length - 1].id,
        layerId: this.objectsToSave[this.objectsToSave.length - 1].layerId,
        styleId: this.objectsToSave[this.objectsToSave.length - 1].styleId,
        baseFill: this.objectsToSave[this.objectsToSave.length - 1].baseFill,
        baseStroke: this.objectsToSave[this.objectsToSave.length - 1].baseStroke,
        baseVertexStroke: this.objectsToSave[this.objectsToSave.length - 1].baseVertexStroke,
        strokeWidth: this.objectsToSave[this.objectsToSave.length - 2].strokeWidth, //get stroke width from line to account for max line width, circle gets reduced automatically.
        opacity: this.objectsToSave[this.objectsToSave.length - 1].opacity,
        description: this.objectsToSave[this.objectsToSave.length - 1].description,
        takeoffId: this.objectsToSave[this.objectsToSave.length - 1].takeoffId,
        multiPageId,
      };

      CallbackInvoker.invoke({
        name: CANVAS_CALLBACK_NAME.continueRunCallBack,
        type: 'notify',
        data: { runInfo },
      });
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

  isActive(methodName?: keyof AnnotationTool): boolean {
    return (
      super.isActive() &&
      ActiveTool.tool &&
      ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.pointGroup &&
      (Config.isValidScale(Config.DRAWINGSCALE) || methodName === 'cancelRun')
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

      CallbackInvoker.invoke({
        name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
        type: 'notify',
        data: { currentRun: this.dataSerializer.serializeAllObjects(ActiveRun.run) },
      });
    }
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
      ordinal: 0,
      counted: true,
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

  private setContinuedRunValues(runInfo: MultiPageRunInfo) {
    const continuedRunOptions = {
      groupType: runInfo.groupType,
      layer: runInfo.layerId,
      layerId: runInfo.layerId,
      styleId: runInfo.styleId,
      baseFill: runInfo.baseFill,
      baseStroke: runInfo.baseStroke,
      baseVertexStroke: runInfo.baseVertexStroke,
      strokeWidth: runInfo.strokeWidth,
      ordinal: 0,
      counted: true,
      detailScaleMultiplier: null,
      workspaceId: '',
      elevation: 0,
      opacity: runInfo.opacity,
      multiPageId: runInfo.multiPageId,
      takeoffId: runInfo.takeoffId,
      description: runInfo.description,
    };
    return continuedRunOptions;
  }
}
