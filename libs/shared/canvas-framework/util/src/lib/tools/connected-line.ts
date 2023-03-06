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
import Calculate from '../core/calculate';
import CallbackInvoker, { CancelRunCallBackData } from '../core/callback-invoker';
import Connection, { ObjectConnection } from '../core/connection';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { PolarUtils } from '../core/utilities.polar';
import { UncountUtils } from '../core/utilities.uncount';
import WorkspaceUtil from '../core/utilities.workspace';
import { CursorEventsProcessor } from '../events/cursor-events.processor';
import { AnnotationTool } from './tool.annotation';

export default class ConnectedLineTool extends AnnotationTool {
  private additionStarts = 0;
  private checkedDetailScale = false;
  private readonly isoLengthEntries: any[] = [];
  private readonly lines: any = [];
  private lineInProgress: any = null;
  private readonly objectsToSave: any[] = [];
  private runStarted = false;

  constructor(
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private connection: Connection,
    private cursorEventsProcessor: CursorEventsProcessor,
    private dataSerializer: DataSerializer,
    private decoration: Decoration,
    private utilities: Utilities,
    private workspaceUtil: WorkspaceUtil
  ) {
    super();
  }

  isActive(methodName?: keyof AnnotationTool) {
    return (
      super.isActive() &&
      ActiveTool.tool &&
      ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.connectedLine &&
      (Config.isValidScale(Config.DRAWINGSCALE) || methodName === 'cancelRun')
    );
  }

  getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
      ordinal: 0,
      counted: true,
      detailScaleMultiplier: null,
      workspaceId: '',
      elevation: 0,
      isIsometric: ActiveCanvas.isIsoMode,
    };
  }

  onMouseUp(event) {
    if (event.e.button !== 0 || ActiveMode.mode.name === MODES.pan) {
      return;
    }

    if (ActiveTool.tool.continuedRun && !this.runStarted) {
      this.options = this.setContinuedRunValues(ActiveTool.tool.runInfo);
    }

    if (ActiveTool.tool.groupId) {
      this.options.groupId = ActiveTool.tool.groupId;
    }

    if (!this.options.groupId) {
      this.options.groupId = ObjectUtils.generateGuid();
    }

    if (ActiveTool.tool.takeoffId) {
      this.options.takeoffId = ActiveTool.tool.takeoffId;
      this.options.takeoffItem = ActiveTool.tool.takeoffItem;
    }

    this.options.isIsometric = ActiveCanvas.isIsoMode;
    this.runStarted = true;
    const pointer = this.canvas.getPointer(event.e);
    let points = [pointer.x, pointer.y, pointer.x, pointer.y];

    this.options.ordinal = this.options.ordinal + 2;

    if (this.lines.length > 0) {
      this.objectsToSave.push(this.lineInProgress);
    }

    if (PolarUtils.isPolarActive() && this.lines.length > 0) {
      points = [this.lines[this.lines.length - 1].x2, this.lines[this.lines.length - 1].y2, pointer.x, pointer.y];
      this.lineInProgress = ObjectFactory.buildLine(this.options, points);
    } else {
      this.lineInProgress = ObjectFactory.buildLine(this.options, points);
    }

    if (Config.showSegmentLength) {
      const lengthText = Decoration.drawLengthText('', { groupType: this.options.groupType });
      this.decoration.attach(this.lineInProgress, lengthText, false);
    }

    //line is drawn first but counts second in the run so change the ordinal back one for the next circle.
    this.options.ordinal = this.options.ordinal - 1;

    //if ctrl is held down uncount the circle
    if (UncountUtils.isUncountActive()) {
      this.options.counted = false;
    }

    let circle;

    if (this.lines.length === 0) {
      const connection: ObjectConnection[] = [{ attach: 'start', line: this.lineInProgress }];
      circle = ObjectFactory.buildCircle(this.options, this.lineInProgress.x1, this.lineInProgress.y1) as any;

      this.connection.connect(circle, connection);

      if (ActiveTool.tool.continuedRun) {
        //update the first point with the continued run info if this is a continued run
        circle.multiDrawingLink = {
          linkRevisionId: ActiveTool.tool.runInfo.revisionId,
          linkGroupId: ActiveTool.tool.runInfo.groupId,
          linkDrawingName: ActiveTool.tool.runInfo.drawingName,
          linkPointId: ActiveTool.tool.runInfo.linkPointId,
          thisRevisionId: ActiveCanvas.drawingId,
          thisDrawingName: ActiveCanvas.drawingName,
          allCounts: ActiveTool.tool.runInfo?.drawingCounts,
        };

        const linkText = Decoration.drawLink({ position: 'left', multiDrawingLink: circle.multiDrawingLink });
        this.decoration.attach(circle, linkText, true);
        circle.showDecorations(true);
      }
    } else {
      const connections: ObjectConnection[] = [
        { attach: 'end', line: this.lines[this.lines.length - 1] },
        { attach: 'start', line: this.lineInProgress },
      ];
      circle = ObjectFactory.buildCircle(this.options, this.lineInProgress.x1, this.lineInProgress.y1);
      this.connection.connect(circle, connections);
    }

    this.lineInProgress.counted = !DisconnectUtils.isDisconnectActive();
    //set style of uncounted circle
    circle.counted = !UncountUtils.isUncountActive();
    circle.multiPageId = this.options.multiPageId;

    this.objectsToSave.push(circle);
    this.lines.push(this.lineInProgress);

    this.utilities.setObjectSpecialStyle(circle);
    this.utilities.setObjectSpecialStyle(this.lineInProgress);

    this.canvas.add(circle);
    this.canvas.add(this.lineInProgress);

    // Call after adding circle so decorations get attached to the correct canvas
    if (ActiveCanvas.isInAdderMode) {
      circle.adder = ActiveCanvas.adderValue;

      const adderText = Decoration.drawAdderText(circle.adder + Config.DRAWINGSCALE.drawingUoM.abbreviation, null);
      this.decoration.attach(circle, adderText, true);
      circle.updateDecorations(false);
      circle.showDecorations(true);
    }

    if (!ActiveTool.tool.isAddition && ActiveTool.properties.pointText) {
      circle.pointText = ActiveTool.properties.pointText;
    }

    if (circle.pointText) {
      const pointText = Decoration.drawText(circle.pointText, <any>{
        position: ActiveCanvas.isInAdderMode || ActiveCanvas.isElevationMode ? 'bottom-right' : 'top-right',
      });
      this.decoration.attach(circle, pointText, Config.showPointText);
      circle.updateDecorations(false);
      circle.showDecorations(Config.showPointText);
    }

    if (!this.checkedDetailScale) {
      const detailScale = this.workspaceUtil.getDetailScale(circle);
      this.options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
      this.options.workspaceId = detailScale.workspaceId;
      this.lineInProgress.detailScaleMultiplier = this.options.detailScaleMultiplier;
      this.lineInProgress.workspaceId = this.options.workspaceId;
      circle.detailScaleMultiplier = this.options.detailScaleMultiplier;
      circle.workspaceId = this.options.workspaceId;
      for (let i = 0; i < this.objectsToSave.length; i++) {
        this.objectsToSave[i].detailScaleMultiplier = this.options.detailScaleMultiplier;
        this.objectsToSave[i].workspaceId = this.options.workspaceId;
      }
      this.checkedDetailScale = true;
    }

    this.options.ordinal = this.options.ordinal + 1;

    ActiveRun.run = this.objectsToSave;

    CallbackInvoker.invoke({
      name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
      type: 'notify',
      data: { currentRun: this.dataSerializer.serializeAllObjects(ActiveRun.run) },
    });
    this.canvas.requestRenderAll();
  }

  onMouseMove(event) {
    this.moveToPointer(this.canvas.getPointer(event));
  }

  onKeyDown(e) {
    if (e.which === Constants.KEY_CODES.Enter) {
      /* end run */
      if (ActiveRun.valid) {
        this.endRun({ continueRun: false, notify: false });
      }
    } else if (DisconnectUtils.isDisconnectActive()) {
      //disconnected Run
      this.lineInProgress.counted = false;
      this.lineInProgress.length = 0;

      if (this.lineInProgress.decorations) {
        this.lineInProgress.showDecorations(false);
      }

      this.utilities.setObjectSpecialStyle(this.lineInProgress);
      this.canvas.requestRenderAll();
    }
  }

  setElevation(args: { elevation: number }) {
    this.options.elevation = ActiveTool.properties.elevation = args.elevation;

    // show elevation indicator if the run has at least one point
    if (
      this.objectsToSave.length > 0 &&
      this.objectsToSave[this.objectsToSave.length - 1].elevation !== args.elevation
    ) {
      if (args.elevation && ActiveTool.properties.pointText) {
        if (this.objectsToSave[this.objectsToSave.length - 1].decorations) {
          this.objectsToSave[this.objectsToSave.length - 1].removeDecorations();
        }
        if (Config.showPointText) {
          const pointText = Decoration.drawText(ActiveTool.properties.pointText, <any>{
            position: args.elevation ? 'bottom-right' : 'top-right',
          });
          this.decoration.attach(this.objectsToSave[this.objectsToSave.length - 1], pointText, Config.showPointText);
          this.objectsToSave[this.objectsToSave.length - 1].updateDecorations(false);
          this.objectsToSave[this.objectsToSave.length - 1].showDecorations(Config.showPointText);
        }
      }
      this.setElevationToElement(args.elevation, this.objectsToSave[this.objectsToSave.length - 1]);
    }

    if (this.lineInProgress) {
      this.lineInProgress.elevation = args.elevation;
    }

    ActiveRun.run = this.objectsToSave;

    CallbackInvoker.invoke({
      name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
      type: 'notify',
      data: { currentRun: this.dataSerializer.serializeAllObjects(ActiveRun.run) },
    });
  }

  endRun(args?: { continueRun?: boolean; notify?: boolean }) {
    if (!args) {
      args = {};
    }

    if (args.notify === undefined) {
      args.notify = !args.continueRun;
    }

    if (this.objectsToSave.length > 2) {
      this.runStarted = false;

      for (let c = 0; c < this.objectsToSave.length; c++) {
        if (this.objectsToSave[c].decorations) {
          this.objectsToSave[c].showDecorations(false);
        }

        this.objectsToSave[c].locked = false;
      }

      //remove extra line from last circle
      this.objectsToSave[this.objectsToSave.length - 1].removeConnection(this.lineInProgress.id);
      this.removeLineInProgress();

      ActiveCanvas.isInAdderMode = false;
      ActiveCanvas.isElevationMode = false;

      //count the final group of objects for saving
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
          groupId: this.objectsToSave[this.objectsToSave.length - 1].groupId,
          groupType: this.objectsToSave[this.objectsToSave.length - 1].groupType,
          drawingCounts,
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

      Utilities.setObjectsSelectionBehavior(this.objectsToSave);

      this.dataSerializer.saveObjects([...this.objectsToSave], {
        isNew: !ActiveTool.tool.isAddition,
        unCount: false,
        notify: args.notify,
        context: null,
        runEnded: true,
      });

      this.resetToolState();
      this.canvas.requestRenderAll();
    } else {
      //can't create a single point in a run
      this.cancelRun({ isExternal: false });
    }
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunCallBackData {
    this.runStarted = false;

    this.objectsToSave.forEach((obj, index) => {
      if (ActiveTool.tool.isAddition) {
        if (index === this.additionStarts - 1) {
          const endConnection = obj.connections.find((c) => c.attach === 'start');

          obj.removeConnection(endConnection.line.id);
        } else if (index > this.additionStarts - 1) {
          ObjectUtils.destroy(obj);
        }
      } else {
        ObjectUtils.destroy(obj);
      }
    });

    this.removeLineInProgress();

    ActiveCanvas.isInAdderMode = false;
    ActiveCanvas.isElevationMode = false;

    this.canvas.requestRenderAll();

    const data = {
      isExternal: args.isExternal,
      groupId: this.options.groupId,
    };

    this.resetToolState();

    return data;
  }

  undoInRun() {
    if (this.lines.length < 2) {
      if (this.additionStarts > 0 || (this.additionStarts === 0 && this.lines.length === 0)) {
        // Cancel on last undo when adding to run
        const isExternal = !Boolean(ActiveTool.tool.takeoffId);
        this.canvas.fire(Constants.EVENTS.cancelRun, { isExternal });
      } else {
        // Restart the run
        this.resetRun();
      }
      return;
    }

    this.removeLineInProgress();

    const lastCircle = this.objectsToSave.pop();
    ObjectUtils.destroy(lastCircle);

    this.lineInProgress = this.objectsToSave.pop();
    if (this.lineInProgress) {
      this.options.ordinal = this.options.ordinal - 2;

      ActiveRun.run = this.objectsToSave;

      CallbackInvoker.invoke({
        name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
        type: 'notify',
        data: { currentRun: this.dataSerializer.serializeAllObjects(ActiveRun.run) },
      });

      const newLastCircle = this.objectsToSave[this.objectsToSave.length - 1];
      this.options.elevation = newLastCircle.elevation;

      this.moveToPointer(this.cursorEventsProcessor.getMostRecentPointer());
    }
  }

  resetRun() {
    this.objectsToSave.forEach((obj, index) => {
      if (ActiveTool.tool.isAddition) {
        if (index === this.additionStarts - 1) {
          const endConnection = obj.connections.find((c) => c.attach === 'start');
          obj.removeConnection(endConnection.line.id);
        } else if (index > this.additionStarts - 1) {
          ObjectUtils.destroy(obj);
        }
      } else {
        ObjectUtils.destroy(obj);
      }
    });

    this.removeLineInProgress();
    this.canvas.requestRenderAll();

    this.additionStarts = 0;
    this.checkedDetailScale = false;
    this.isoLengthEntries.length = 0;
    this.lines.length = 0;
    this.lineInProgress = null;
    this.objectsToSave.length = 0;
    this.runStarted = false;
  }

  resetToolState() {
    this.additionStarts = 0;
    this.checkedDetailScale = false;
    this.isoLengthEntries.length = 0;
    this.lines.length = 0;
    this.lineInProgress = null;
    this.objectsToSave.length = 0;
    this.runStarted = false;

    ActiveTool.properties.elevation = 0;

    CallbackInvoker.invoke({
      name: CANVAS_CALLBACK_NAME.displayVerticalInputCallback,
      type: 'notify',
      data: { displayState: false },
    });

    super.resetToolState();
  }

  private moveToPointer(pointer: { x: number; y: number }) {
    if (ActiveTool.tool.isAddition) {
      // might not be the best place for this
      // check to see if the addition has started, create the first line, update the last circle with first line
      // start run
      if (this.lineInProgress === null) {
        this.runStarted = true;
        this.options.groupId = ActiveTool.tool.groupId;
        let group = Selector.getObjectGroup(this.options.groupId);
        group = sortBy(group, 'ordinal');
        const lastCircle = last(group);
        const lastLine = group[group.length - 2];
        const startPoints = [lastCircle.left, lastCircle.top, lastCircle.left, lastCircle.top];
        this.setAdditionOptions(lastCircle, lastLine);
        this.options.isIsometric = ActiveCanvas.isIsoMode;
        this.options.counted = true;
        this.additionStarts = group.length;
        this.checkedDetailScale = true;

        this.lineInProgress = ObjectFactory.buildLine(this.options, startPoints);
        const lengthText = Decoration.drawLengthText('', { groupType: this.options.groupType });
        this.decoration.attach(this.lineInProgress, lengthText, false);
        this.lines.push(this.lineInProgress);
        this.canvas.add(this.lineInProgress);

        const connection: ObjectConnection[] = [{ attach: 'start', line: this.lineInProgress }];
        this.connection.connect(lastCircle, connection);

        for (let i = 0; i < group.length - 1; i++) {
          this.objectsToSave.push(group[i]);
        }
        this.objectsToSave.push(lastCircle);
      }
    }

    if (!this.runStarted) {
      return;
    }

    if (this.lineInProgress.decorations) {
      this.lineInProgress.showDecorations(false);
    }

    this.redrawLine(pointer);

    if (DisconnectUtils.isDisconnectActive()) {
      this.lineInProgress.counted = false;
      this.lineInProgress.length = 0;
    } else {
      this.lineInProgress.counted = true;
    }

    this.utilities.setObjectSpecialStyle(this.lineInProgress);

    const lineLengths = Calculate.getScaledLineLengths(this.lineInProgress);
    this.lineInProgress.length = lineLengths.length;
    this.lineInProgress.rawLength = lineLengths.rawLength;

    if (this.lineInProgress.decorations) {
      this.lineInProgress.updateDecorations(true);
      this.lineInProgress.showDecorations(true);
    }
    this.lineInProgress.setCoords();
    this.lineInProgress.visible = true;
    this.canvas.requestRenderAll();
  }

  private setAdditionOptions(lastCircle, lastLine) {
    this.options.baseFill = lastCircle.baseFill;
    this.options.baseStroke = lastLine.baseStroke;
    this.options.baseStrokeDashArray = lastLine.baseStrokeDashArray || null;
    this.options.baseVertexStroke = lastCircle.baseVertexStroke;
    this.options.circleStyle = lastCircle.circleStyle;
    this.options.customDescription = lastCircle.customDescription;
    this.options.description = lastCircle.description;
    this.options.detailScaleMultiplier = lastCircle.detailScaleMultiplier;
    this.options.elevation = lastCircle.elevation;
    this.options.fill = lastCircle.baseFill;
    this.options.jobId = lastCircle.jobId;
    this.options.jobName = lastCircle.jobName;
    this.options.layerId = lastLine.layerId;
    this.options.linePattern = lastLine.linePattern || null;
    this.options.multiPageId = lastCircle.multiPageId;
    this.options.opacity = lastCircle.opacity;
    this.options.ordinal = lastCircle.ordinal + 1;
    this.options.pointText = lastCircle.pointText || '';
    this.options.radius = lastCircle.radius;
    this.options.stroke = lastLine.baseStroke;
    this.options.strokeDashArray = lastLine.baseStrokeDashArray || null;
    this.options.strokeWidth = lastLine.strokeWidth;
    this.options.styleId = lastLine.styleId;
    this.options.symbolPointId = lastCircle.symbolPointId;
    this.options.takeoffId = lastCircle.takeoffId;
    this.options.takeoffItem = lastCircle.takeoffItem;
    this.options.vertexStroke = lastCircle.baseVertexStroke;
    this.options.workspaceId = lastCircle.workspaceId;
  }

  private redrawLine(pointer: { x: number; y: number }) {
    if (!DisconnectUtils.isDisconnectActive()) {
      const coords = PolarUtils.getPolarCoords(pointer, this.lineInProgress.x1, this.lineInProgress.y1);

      this.lineInProgress.set({ x2: coords.x, y2: coords.y, scaleX: 1, scaleY: 1 });
    } else {
      this.lineInProgress.set({ x2: pointer.x, y2: pointer.y, scaleX: 1, scaleY: 1 });
    }
  }

  private removeLineInProgress() {
    this.canvas.remove(ActiveCanvas.line1Text);

    if (this.lineInProgress && this.lineInProgress.lengthText) {
      this.canvas.remove(this.lineInProgress.lengthText);
    }

    ObjectUtils.destroy(this.lineInProgress);

    this.lines.pop();
  }

  private setElevationToElement(elevation, elevationPoint) {
    const increaseElevation = elevation >= elevationPoint.elevation;

    const bindInfo = {
      left: elevationPoint.left,
      top: elevationPoint.top,
      radius: elevationPoint.radius,
      solidStroke: true,
      bindObj: {},
    };

    elevationPoint.elevation = elevation;

    if (elevationPoint.ordinal > 1) {
      const indicatorStyle = increaseElevation ? Config.ELEVATION_INDICATOR.above : Config.ELEVATION_INDICATOR.below;
      const crossPoint = Decoration.drawCrossPoint(bindInfo.left, bindInfo.top, bindInfo.radius, indicatorStyle);
      this.decoration.attach(elevationPoint, crossPoint.line1, true);
      this.decoration.attach(elevationPoint, crossPoint.line2, true);
    }

    const elevationText = Decoration.drawElevationText(
      elevationPoint.elevation,
      Config.DRAWINGSCALE.drawingUoM.abbreviation,
      null
    );
    this.decoration.attach(elevationPoint, elevationText, true);

    elevationPoint.showDecorations(false);

    if (elevationPoint.decorations) {
      elevationPoint.visibleDecorations = Config.showAdderAndElevation; // force to display the elevation and cross point
      elevationPoint.updateDecorations(false);
      elevationPoint.showDecorations(true, true);
    }

    this.canvas.requestRenderAll();
  }

  private setContinuedRunValues(runInfo: MultiPageRunInfo) {
    const continuedRunOptions = {
      groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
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
