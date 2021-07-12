import _ from 'lodash';
import * as $ from 'jquery';
import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import ActiveCanvas from '../+state/active-canvas';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import Config from '../config/config';
import Constants from '../config/constants';
import Calculate from '../core/calculate';
import CallbackHandler from '../core/callback-handler';
import Connection, { ObjectConnection } from '../core/connection';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { PolarUtils } from '../core/utilities.polar';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { UnCountUtils } from '../core/utilities.uncount';
import { AnnotationTool } from './tool.annotation';

/** ConnectedLine Tool
 *  Tool to draw a 'run' a set of circles with this.lines connecting them
 *  TODO refactor, this tool has become a Frankensteinian monster of epic proportions
 *
 *  canvas.manager.js init calls bindToolConnectedLine
 *  set ActiveTool.tool.name = 'connectedLine' to activate
 *
 *
 * Callbacks:
 *          CallbackHandler.invoke.getCurrentRunCallBack
 *          CallbackHandler.invoke.continueRunCallBack
 *          CallbackHandler.invoke.endRunCallBack
 *          CallbackHandler.invoke.cancelRunCallBack
 *          CallbackHandler.invoke.displayVerticalInputCallback
 */
export default class ConnectedLineTool extends AnnotationTool {
  private additionStarts = 0;
  private checkedDetailScale = false;
  private currentElevation = 0;
  private elevationChanged = false;
  private readonly isoLengthEntries: any[] = [];
  private keyboardCapturedData = '';
  private readonly lines: any = [];
  private lineInProgress: any = null;
  private lineWithoutLength = false;
  private readonly objectsToSave: any[] = [];
  private runStarted = false;

  isActive() {
    return ActiveTool.tool && AnnotationsConstants.GROUP_TYPE.connectedLine === ActiveTool.tool.name;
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
    if (event.e.button !== 0) {
      return;
    }

    if (ActiveTool.tool.continuedRun && !this.runStarted) {
      this.options = this.setContinuedRunValues(ActiveTool.tool.runInfo) as any;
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

    this.runStarted = true;
    const pointer = ActiveCanvas.canvas.getPointer(event.e);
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

    const lengthText = Decoration.drawLengthText('', { groupType: this.options.groupType });
    Decoration.attach(this.lineInProgress, lengthText, false);

    //line is drawn first but counts second in the run so change the ordinal back one for the next circle.
    this.options.ordinal = this.options.ordinal - 1;

    //if ctrl is held down uncount the circle
    if (UnCountUtils.isUnCountActive()) {
      this.options.counted = false;
    }

    let circle;

    if (this.lines.length === 0) {
      const connection: ObjectConnection[] = [{ attach: 'start', line: this.lineInProgress }];
      circle = ObjectFactory.buildCircle(this.options, this.lineInProgress.x1, this.lineInProgress.y1) as any;

      Connection.connect(circle, connection);

      if (ActiveTool.tool.continuedRun) {
        //update the first point with the continued run info if this is a continued run
        circle.multiDrawingLink = {
          linkRevisionId: ActiveTool.tool.runInfo.revisionId,
          linkDrawingName: ActiveTool.tool.runInfo.drawingName,
          linkPointId: ActiveTool.tool.runInfo.linkPointId,
          linkLength: ActiveTool.tool.runInfo.length,
          linkCount: ActiveTool.tool.runInfo.count,
          thisLength: 0,
          thisCount: 0,
          thisRevisionId: ActiveCanvas.drawingId,
          thisDrawingName: ActiveCanvas.drawingName,
          allCounts: ActiveTool.tool.drawingCounts,
        };

        const linkText = Decoration.drawLink('3', { position: 'left' });
        Decoration.attach(circle, linkText, true);
      }
    } else if (PolarUtils.isPolarActive() && !DisconnectUtils.isDisconnectActive()) {
      const connections: ObjectConnection[] = [
        { attach: 'end', line: this.lines[this.lines.length - 1] },
        { attach: 'start', line: this.lineInProgress },
      ];
      circle = ObjectFactory.buildCircle(
        this.options,
        this.lines[this.lines.length - 1].x2,
        this.lines[this.lines.length - 1].y2
      );
      Connection.connect(circle, connections);
    } else {
      this.redrawLine(event);
      const connections: ObjectConnection[] = [
        { attach: 'end', line: this.lines[this.lines.length - 1] },
        { attach: 'start', line: this.lineInProgress },
      ];
      circle = ObjectFactory.buildCircle(this.options, this.lineInProgress.x1, this.lineInProgress.y1);
      Connection.connect(circle, connections);
    }

    if (ActiveCanvas.adderMode) {
      circle.adder = ActiveCanvas.adderValue;
      circle.counted = false;
      const adderText = Decoration.drawAdderText(circle.adder + Config.DRAWINGSCALE.drawingUoM.abbreviation, null);
      Decoration.attach(circle, adderText, true);
      circle.showDecorations(true);
    }

    if (this.elevationChanged) {
      // always set elevation for first element,
      // otherwise only set if elevation is different from previous
      if (this.objectsToSave.length === 0 || this.currentElevation !== circle.elevation) {
        this.setElevationToElement(this.currentElevation, circle);
      }
    }

    if (circle.decorations) {
      circle.visibleDecorations = true; // force to display the adder of circle
      circle.updateDecorations(false);
      circle.showDecorations(true);
      circle.visibleDecorations = false; // reset to display the adder of circle
    }

    this.lineInProgress.counted = !DisconnectUtils.isDisconnectActive();
    //set style of uncounted circle
    circle.counted = !UnCountUtils.isUnCountActive();

    this.lines.push(this.lineInProgress);
    this.objectsToSave.push(circle);

    Utilities.setObjectSpecialStyle(this.lineInProgress);
    Utilities.setObjectSpecialStyle(circle);

    ActiveCanvas.canvas.add(this.lineInProgress);
    ActiveCanvas.canvas.add(circle);

    if (!this.checkedDetailScale) {
      const detailScale = Utilities.getDetailScale(circle);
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

    CallbackHandler.invoke({
      name: Constants.CALLBACK.getCurrentRunCallBack,
      type: 'notify',
      data: { currentRun: DataSerializer.serializeAllObjects(ActiveRun.run) },
    });
    ActiveCanvas.canvas.requestRenderAll();
  }

  onMouseMove(event) {
    if (ActiveTool.tool.isAddition) {
      // might not be the best place for this
      // check to see if the addition has started, create the first line, update the last circle with first line
      // start run
      if (this.lineInProgress === null) {
        this.runStarted = true;
        this.options.groupId = ActiveTool.tool.groupId;
        let group = Selector.getObjectGroup(this.options.groupId);
        group = _.sortBy(group, 'ordinal');
        const lastCircle = _.last(group);
        const lastLine = group[group.length - 2];
        const startPoints = [lastCircle.left, lastCircle.top, lastCircle.left, lastCircle.top];
        this.options.ordinal = lastCircle.ordinal + 1;
        this.options.fill = lastCircle.baseFill;
        this.options.baseFill = lastCircle.baseFill;
        this.options.baseStroke = lastLine.baseStroke;
        this.options.baseVertexStroke = lastCircle.baseVertexStroke;
        this.options.baseStrokeDashArray = lastLine.baseStrokeDashArray;
        this.options.styleId = lastLine.styleId;
        this.options.stroke = lastLine.baseStroke;
        this.options.vertexStroke = lastCircle.baseVertexStroke;
        this.options.radius = lastCircle.radius;
        this.options.strokeDashArray = lastLine.baseStrokeDashArray;
        this.options.strokeWidth = lastLine.strokeWidth;
        this.options.takeoffId = lastCircle.takeoffId;
        this.options.takeoffItem = lastCircle.takeoffItem;
        this.options.detailScaleMultiplier = lastCircle.detailScaleMultiplier;
        this.options.workspaceId = lastCircle.workspaceId;
        this.options.isIsometric = ActiveCanvas.isIsoMode;
        this.options.jobId = lastCircle.jobId;
        this.options.jobName = lastCircle.jobName;
        this.options.elevation = lastCircle.elevation;
        this.additionStarts = group.length;
        this.checkedDetailScale = true;
        this.options.counted = true;

        this.lineInProgress = ObjectFactory.buildLine(this.options, startPoints);
        const lengthText = Decoration.drawLengthText('', { groupType: this.options.groupType });
        Decoration.attach(this.lineInProgress, lengthText, false);
        this.lines.push(this.lineInProgress);
        ActiveCanvas.canvas.add(this.lineInProgress);

        const connection: ObjectConnection[] = [{ attach: 'start', line: this.lineInProgress }];
        Connection.connect(lastCircle, connection);

        lastCircle.line2 = this.lineInProgress;
        lastCircle.line2Id = this.lineInProgress.id;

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

    this.redrawLine(event);

    if (DisconnectUtils.isDisconnectActive()) {
      this.lineInProgress.counted = false;
      this.lineInProgress.length = 0;
    } else {
      this.lineInProgress.counted = true;
    }

    Utilities.setObjectSpecialStyle(this.lineInProgress);

    const lineLengths = Calculate.getScaledLineLengths(this.lineInProgress);
    this.lineInProgress.length = lineLengths.length;
    this.lineInProgress.rawLength = lineLengths.rawLength;

    if (this.lineInProgress.decorations) {
      this.lineInProgress.updateDecorations(true);
      this.lineInProgress.showDecorations(true);
    }
    this.lineInProgress.setCoords();
    this.lineInProgress.visible = true;
    ActiveCanvas.canvas.requestRenderAll();
  }

  onKeyDown(e) {
    if (e.which === Constants.KEY_CODES.Enter) {
      /* end run */
      if (ActiveRun.valid) {
        this.endRun({ continueRun: false, notify: false, runEndedFromCanvas: true });
      }
    } else if (e.which === Constants.KEY_CODES.Escape) {
      this.cancelRun(Boolean(ActiveTool.tool.takeoffId));
    } else if (DisconnectUtils.isDisconnectActive()) {
      //disconnected Run
      this.lineInProgress.counted = false;
      this.lineInProgress.length = 0;

      if (this.lineInProgress.decorations) {
        this.lineInProgress.showDecorations(false);
      }

      Utilities.setObjectSpecialStyle(this.lineInProgress);
      ActiveCanvas.canvas.requestRenderAll();
    }
  }

  setElevation(args: { elevation: number }) {
    this.currentElevation = this.options.elevation = ActiveTool.properties.elevation = args.elevation;
    this.elevationChanged = true;

    // show elevation indicator if the run has at least one point
    if (
      this.objectsToSave.length > 0 &&
      this.objectsToSave[this.objectsToSave.length - 1].elevation !== args.elevation
    ) {
      this.setElevationToElement(args.elevation, this.objectsToSave[this.objectsToSave.length - 1]);
    }

    if (this.lineInProgress) {
      this.lineInProgress.elevation = args.elevation;
    }
  }

  endRun(args: { continueRun?: boolean; notify?: boolean; runEndedFromCanvas?: boolean }) {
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

      if (ActiveCanvas.isIsoMode) {
        var x = 0;

        for (var i = 0; i < this.objectsToSave.length; i++) {
          if (this.objectsToSave[i].type === 'line') {
            var result = $.grep(this.isoLengthEntries, function (e) {
              return e.ordinal === this.objectsToSave[i].ordinal;
            });
            if (result.length > 0) {
              if (isNaN(result[0].value) || result[0].value === 0) {
                this.lineWithoutLength = true;
              } else {
                this.objectsToSave[i].isoLength = result[0].value;
              }
            } else {
              this.lineWithoutLength = true;
            }

            x++;
          } else {
            this.objectsToSave[i].isoLength = 0;
          }
        }
        if (this.lineWithoutLength) {
          for (var i = 0; i < this.objectsToSave.length; i++) {
            //if any line segments do not have a valid isoLength, the whole group will be uncounted until they enter it in the info directive.

            this.objectsToSave[i].counted = false;
            Utilities.setObjectSpecialStyle(this.objectsToSave[i]);
          }
          ActiveCanvas.canvas.requestRenderAll();
        }
      }

      if (ActiveCanvas.adderMode) {
        ActiveCanvas.adderMode = false;
      }

      if (this.keyboardCapturedData) {
        this.objectsToSave[this.objectsToSave.length - 1].elevation = this.keyboardCapturedData;
      }

      //count the final group of objects for saving
      const groupCount = Utilities.getObjectGroupCounts(this.objectsToSave);
      let drawingCounts = [];
      if (ActiveTool.tool.drawingCounts) {
        drawingCounts = ActiveTool.tool.drawingCounts;
      }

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
      let drawingCount2 = {};
      if (args.continueRun) {
        drawingCount2 = {
          revisionId: ActiveCanvas.drawingId,
          drawingName: ActiveCanvas.drawingName,
          linkPointId: this.objectsToSave[this.objectsToSave.length - 1].id,
          groupId: this.options.groupId,
          length: groupCount.countedLength,
          count: groupCount.countedCount,
          segment: groupCount.countedSegments,
        };
        drawingCounts.push(drawingCount2);
      }

      if (ActiveTool.tool.continuedRun) {
        //update the first point with the continued run calculated length and count if this is a continued run
        this.objectsToSave[0].multiDrawingLink.thisLength = groupCount.countedLength;
        this.objectsToSave[0].multiDrawingLink.thisCount = groupCount.countedCount;
        this.objectsToSave[0].multiDrawingLink.allCounts = drawingCounts;
        this.objectsToSave[0].supportHover = true;

        //if more than one drawing in the continued run group we need the counts

        //if not continuing the run further consume the continued run localstorage info.
        if (!args.continueRun)
          CallbackHandler.invoke({ name: 'runContinuedSuccessfullyCallBack', type: 'notify', data: {} });
      }

      if (args.continueRun) {
        //add multiDrawingLink to last circle in the run

        this.objectsToSave[this.objectsToSave.length - 1].multiDrawingLink = {
          linkRevisionId: 'PENDING',
          linkDrawingName: 'PENDING',
          linkPointId: 'PENDING',
          linkLength: 0,
          linkCount: 0,
          thisRevisionId: ActiveCanvas.drawingId,
          thisDrawingName: ActiveCanvas.drawingName,
          thisLength: groupCount.countedLength,
          thisCount: groupCount.countedCount,
          allCounts: drawingCounts,
        };

        this.objectsToSave[this.objectsToSave.length - 1].supportHover = true;

        const runInfo = {
          revisionId: ActiveCanvas.drawingId,
          drawingName: ActiveCanvas.drawingName,
          groupId: this.objectsToSave[this.objectsToSave.length - 1].groupId,
          drawingCount: drawingCounts,
          count: groupCount.countedCount,
          length: groupCount.countedLength,
          linkPointId: this.objectsToSave[this.objectsToSave.length - 1].id,
          layer: this.objectsToSave[this.objectsToSave.length - 1].layer,
          layerId: this.objectsToSave[this.objectsToSave.length - 1].layerId,
          styleId: this.objectsToSave[this.objectsToSave.length - 1].styleId,
          fill: this.objectsToSave[this.objectsToSave.length - 1].fill,
          baseFill: this.objectsToSave[this.objectsToSave.length - 1].baseFill,
          stroke: this.objectsToSave[this.objectsToSave.length - 1].stroke,
          baseStroke: this.objectsToSave[this.objectsToSave.length - 1].baseStroke,
          vertexStroke: this.objectsToSave[this.objectsToSave.length - 1].vertexStroke,
          baseVertexStroke: this.objectsToSave[this.objectsToSave.length - 1].baseVertexStroke,
          strokeWidth: this.objectsToSave[this.objectsToSave.length - 2].strokeWidth, //get stroke width from line to account for max line width, circle gets reduced automatically.
          groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
          takeoffId: this.objectsToSave[this.objectsToSave.length - 1].takeoffId,
          takeoffItem: this.objectsToSave[this.objectsToSave.length - 1].takeoffItem,
        };

        CallbackHandler.invoke({
          name: Constants.CALLBACK.continueRunCallBack,
          type: 'notify',
          data: { runInfo: runInfo },
        });
      }

      Utilities.setObjectsSelectionBehavior(this.objectsToSave);

      if (args.runEndedFromCanvas) {
        DataSerializer.saveObjects(this.objectsToSave, {
          isNew: false,
          unCount: false,
          notify: true,
          context: null,
          runEnded: args.runEndedFromCanvas,
        });
      }

      //CallbackHandler.invoke({ name: Constants.CALLBACK.endRunCallBack, type: 'notify', data: {} });
      this.resetToolState();
      ActiveCanvas.canvas.requestRenderAll();
    } else {
      this.cancelRun(!args.runEndedFromCanvas);
      //cant create a single point in a run
    }
  }

  cancelRun(external: boolean = false) {
    this.runStarted = false;

    this.removeLineInProgress();

    this.objectsToSave.forEach((obj, index) => {
      if (ActiveTool.tool.isAddition) {
        if (index > this.additionStarts - 1) {
          ObjectUtils.destroy(obj);
        } else if (index > this.additionStarts - 1) {
          obj.line2 = null;
          obj.line2Id = -1;
        }
      } else {
        ObjectUtils.destroy(obj);
      }
    });

    if (ActiveCanvas.adderMode) {
      ActiveCanvas.adderMode = false;
    }

    CallbackHandler.invoke({
      name: Constants.CALLBACK.cancelRunCallBack,
      type: 'notify',
      data: { external: external, groupId: this.options.groupId },
    });

    this.resetToolState();
  }

  undo() {
    //remove working line
    if (this.lineInProgress && this.lineInProgress.decorations) this.lineInProgress.removeDecorations();
    ActiveCanvas.canvas.remove(this.lineInProgress);
    //set working line to last saved line

    //remove last circle and last saved line
    const lastCircle = this.objectsToSave.pop();

    if (lastCircle.decorations) {
      lastCircle.removeDecorations();
    }
    ActiveCanvas.canvas.remove(lastCircle);

    if (this.objectsToSave.length > 1) {
      this.lineInProgress = this.objectsToSave[this.objectsToSave.length - 1].connections[1].line;
    } else if (this.objectsToSave.length === 1) {
      this.lineInProgress = this.objectsToSave[this.objectsToSave.length - 1].connections[0].line;
    }
    this.options.ordinal = this.options.ordinal - 2;
    ActiveCanvas.canvas.add(this.lineInProgress);

    if (this.lineInProgress.decorations) {
      this.lineInProgress.showDecorations(false);
    }

    ActiveCanvas.canvas.requestRenderAll();
    ActiveRun.run = this.objectsToSave;

    CallbackHandler.invoke({
      name: Constants.CALLBACK.getCurrentRunCallBack,
      type: 'notify',
      data: { currentRun: DataSerializer.serializeAllObjects(ActiveRun.run) },
    });
  }

  resetToolState() {
    this.additionStarts = 0;
    this.checkedDetailScale = false;
    this.currentElevation = 0;
    this.elevationChanged = false;
    this.isoLengthEntries.length = 0;
    this.keyboardCapturedData = '';
    this.lines.length = 0;
    this.lineInProgress = null;
    this.lineWithoutLength = false;
    this.objectsToSave.length = 0;
    this.runStarted = false;

    ActiveTool.properties.elevation = 0;

    CallbackHandler.invoke({
      name: Constants.CALLBACK.displayVerticalInputCallback,
      type: 'notify',
      data: { displayState: false },
    });

    super.resetToolState();
  }

  private redrawLine(event: any) {
    const coords = PolarUtils.getPointerOrPolarCoords(event, this.lineInProgress.x1, this.lineInProgress.y1);

    this.lineInProgress.set({ x2: coords.x, y2: coords.y }).set('scaleX', 1).set('scaleY', 1);
  }

  private removeLineInProgress() {
    ActiveCanvas.canvas.remove(this.lineInProgress);
    ActiveCanvas.canvas.remove(ActiveCanvas.line1Text);

    if (this.lineInProgress && this.lineInProgress.decorations) {
      this.lineInProgress.removeDecorations();
    }
    if (this.lineInProgress && this.lineInProgress.lengthText) {
      ActiveCanvas.canvas.remove(this.lineInProgress.lengthText);
    }

    this.lines.pop();
  }

  private setElevationToElement(elevation, elevationPoint) {
    if (elevation !== 0) {
      const increseElevation = elevation >= elevationPoint.elevation;

      const bindInfo = {
        left: elevationPoint.left,
        top: elevationPoint.top,
        radius: elevationPoint.radius,
        solidStroke: true,
        bindObj: {},
      };

      this.elevationChanged = false;

      elevationPoint.elevation = elevation;

      if (elevationPoint.ordinal > 1) {
        const indicatorStyle = increseElevation ? Config.ELEVATION_INDICATOR.above : Config.ELEVATION_INDICATOR.below;
        const crossPoint = Decoration.drawCrossPoint(bindInfo.left, bindInfo.top, bindInfo.radius, indicatorStyle);
        Decoration.attach(elevationPoint, crossPoint.line1, true);
        Decoration.attach(elevationPoint, crossPoint.line2, true);
      }

      const elevationText = Decoration.drawElevationText(
        elevationPoint.elevation,
        Config.DRAWINGSCALE.drawingUoM.abbreviation,
        null
      );
      Decoration.attach(elevationPoint, elevationText, true);

      elevationPoint.showDecorations(false);

      if (elevationPoint.decorations) {
        elevationPoint.visibleDecorations = true; // force to display the elevation and cross point
        elevationPoint.updateDecorations(false);
        elevationPoint.showDecorations(true, true);
      }

      ActiveCanvas.canvas.requestRenderAll();
    }
  }

  private setContinuedRunValues(runInfo: any) {
    const continuedRunOptions = {
      groupId: runInfo.groupId,
      groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
      layer: runInfo.layer,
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
    };
    return continuedRunOptions;
  }
}
