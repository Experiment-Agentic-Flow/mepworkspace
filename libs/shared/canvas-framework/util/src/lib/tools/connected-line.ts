import _ from 'lodash';
import * as $ from 'jquery';
import { ObjectUtils } from '@hcworkspace/shared/annotations/util';
import ActiveCanvas from '../+state/active-canvas';
import { ActiveKeys } from '../+state/active-keys';
import ActiveMode from '../+state/active-mode';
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

/** ConnectedLine Tool
 *  Tool to draw a 'run' a set of circles with lines connecting them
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
export default class ConnectedLineTool {
  static bindToolConnectedLine() {
    var isConnectedLine = function () {
      return (
        ActiveTool.tool &&
        'connectedLine' === ActiveTool.tool.name &&
        ActiveKeys.keys.activeCode !== 32 &&
        ActiveMode.mode.name !== Constants.MODES.pan
      );
    };

    let options = resetOptions();

    var circle = null;
    var line: any = null;
    var runStarted = false;
    var lineWithoutLength = false;
    var checkedDetailScale = false;
    var elevationChanged = false;
    var currentElevation = 0;
    var elevationChange = 0;

    var lines: any = [];
    var objectsToSave: any[] = [];

    var isoLengthEntries: any[] = [];
    var additionStarts = 0;
    var startDraw = false;
    var groupCount = null;
    var keyboardCapturedData = '';
    var polarActive = false;

    ActiveCanvas.foregroundCanvas.on('mouse:up', function (event: any) {
      if (isConnectedLine() && event.e.button === 0) {
        if (ActiveTool.tool.continuedRun && !runStarted) {
          options = setContinuedRunValues(ActiveTool.tool.runInfo) as any;
        }

        if (ActiveTool.tool.groupId) options.groupId = ActiveTool.tool.groupId;

        if (!ActiveTool.tool.groupId && !options.groupId) {
          options.groupId = ObjectUtils.generateGuid();
        }

        if (ActiveTool.tool.takeoffId !== null && ActiveTool.tool.takeoffId !== '') {
          options.takeoffId = ActiveTool.tool.takeoffId;
        }
        if (ActiveTool.properties.elevation && ActiveTool.properties.elevation !== currentElevation) {
          currentElevation = options.elevation = elevationChange = ActiveTool.properties.elevation;
          elevationChanged = true;
        }

        if (ActiveTool.tool.takeoffId !== null && ActiveTool.tool.takeoffId !== '') {
          options.takeoffId = ActiveTool.tool.takeoffId;
          options.takeoffItem = ActiveTool.tool.takeoffItem;
        }

        if (ActiveTool.properties.elevation && ActiveTool.properties.elevation !== currentElevation) {
          currentElevation = options.elevation = elevationChange = ActiveTool.properties.elevation;
          elevationChanged = true;
        }

        runStarted = true;
        var pointer = ActiveCanvas.foregroundCanvas.getPointer(event.e);
        var points = [pointer.x, pointer.y, pointer.x, pointer.y];

        if (!startDraw) {
          options.ordinal = options.ordinal + 2;

          if (lines.length > 0) {
            objectsToSave.push(line);
          }

          var lengthText = Decoration.drawLengthText('', { groupType: options.groupType });

          if (polarActive && lines.length > 0) {
            points = [lines[lines.length - 1].x2, lines[lines.length - 1].y2, pointer.x, pointer.y];
            line = ObjectFactory.buildLine(options, points);
          } else {
            line = ObjectFactory.buildLine(options, points);
          }

          Decoration.attach(line, lengthText, false);
          //line is drawn first but counts second in the run so change the ordinal back one for the next circle.
          options.ordinal = options.ordinal - 1;

          //if ctrl is held down uncount the circle
          if (
            ActiveKeys.keys.active === Config.keybindings['uncount'] ||
            ActiveKeys.keys.active === Config.keybindings['uncount'].toUpperCase()
          ) {
            options.counted = false;
          }

          if (lines.length === 0) {
            var connection: ObjectConnection[] = [{ attach: 'start', line: line }];
            //  var connectionId = [{ attach: "start", lineId: line.id }];
            circle = ObjectFactory.buildCircle(options, line.x1, line.y1) as any;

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

              var linkText = Decoration.drawLink('3', { position: 'left' });
              Decoration.attach(circle, linkText, true);
            }
          } else if (polarActive) {
            var connections: ObjectConnection[] = [
              { attach: 'end', line: lines[lines.length - 1] },
              { attach: 'start', line: line },
            ];
            circle = ObjectFactory.buildCircle(options, lines[lines.length - 1].x2, lines[lines.length - 1].y2);
            Connection.connect(circle, connections);
          } else {
            redrawLine(event);
            var connections2: ObjectConnection[] = [
              { attach: 'end', line: lines[lines.length - 1] },
              { attach: 'start', line: line },
            ];
            circle = ObjectFactory.buildCircle(options, line.x1, line.y1);
            Connection.connect(circle, connections2);
          }

          if (
            ActiveKeys.keys.active === Config.keybindings['disconnect'] ||
            ActiveKeys.keys.active === Config.keybindings['disconnect'].toUpperCase()
          ) {
            line.counted = false;
          } else {
            line.counted = true;
          }

          lines.push(line);
          ActiveCanvas.foregroundCanvas.add(circle);

          //set style of uncounted circle
          if (
            ActiveKeys.keys.active === Config.keybindings['uncount'] ||
            ActiveKeys.keys.active === Config.keybindings['uncount'].toUpperCase()
          )
            circle.counted = false;
          else circle.counted = true;

          if (ActiveCanvas.adderMode) {
            circle.adder = ActiveCanvas.adderValue;
            circle.counted = false;
            var adderText = Decoration.drawAdderText(circle.adder + Config.DRAWINGSCALE.drawingUoM.abbreviation, null);
            Decoration.attach(circle, adderText, true);
          }

          if (circle.decorations) {
            circle.visibleDecorations = true; // force to display the adder of circle
            circle.updateDecorations(false);
            circle.showDecorations(true);
            circle.visibleDecorations = false; // reset to display the adder of circle
          }

          Utilities.setObjectSpecialStyle(circle);

          objectsToSave.push(circle);
          ActiveCanvas.foregroundCanvas.add(line);

          Utilities.setObjectSpecialStyle(line);

          if (!checkedDetailScale) {
            var detailScale = Utilities.getDetailScale(circle);
            options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
            options.workspaceId = detailScale.workspaceId;
            line.detailScaleMultiplier = options.detailScaleMultiplier;
            line.workspaceId = options.workspaceId;
            circle.detailScaleMultiplier = options.detailScaleMultiplier;
            circle.workspaceId = options.workspaceId;
            for (var i = 0; i < objectsToSave.length; i++) {
              objectsToSave[i].detailScaleMultiplier = options.detailScaleMultiplier;
              objectsToSave[i].workspaceId = options.workspaceId;
            }
            checkedDetailScale = true;
          }

          options.ordinal = options.ordinal + 1;

          elevationChange = 0;
          ActiveRun.run = objectsToSave;

          CallbackHandler.invoke({
            name: Constants.CALLBACK.getCurrentRunCallBack,
            type: 'notify',
            data: { currentRun: DataSerializer.serializeAllObjects(ActiveRun.run) },
          });
          ActiveCanvas.foregroundCanvas.requestRenderAll();
        }
      }
    });

    function setContinuedRunValues(runInfo: any) {
      var continuedRunOptions = {
        groupId: runInfo.groupId,
        groupType: 'connectedLine',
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

    ActiveCanvas.foregroundCanvas.on('mouse:move', function (event: any) {
      if (isConnectedLine()) {
        if (ActiveTool.tool.isAddition) {
          // might not be the best place for this
          // check to see if the addition has started, create the first line, update the last circle with first line
          // start run
          if (line === null) {
            startDraw = false;
            runStarted = true;
            options.groupId = ActiveTool.tool.groupId;
            var group = Selector.getObjectGroup(options.groupId);
            group = _.sortBy(group, 'ordinal');
            var lastCircle = _.last(group);
            var lastLine = group[1];
            var x = lastCircle.left;
            var y = lastCircle.top;
            var startPoints = [x, y, x, y];
            options.ordinal = lastCircle.ordinal + 1;
            options.fill = lastCircle.baseFill;
            options.baseFill = lastCircle.baseFill;
            options.baseStroke = lastLine.baseStroke;
            options.baseVertexStroke = lastCircle.baseVertexStroke;
            options.baseStrokeDashArray = lastLine.baseStrokeDashArray;
            options.styleId = lastLine.styleId;
            options.stroke = lastLine.baseStroke;
            options.vertexStroke = lastCircle.baseVertexStroke;
            options.radius = lastCircle.radius;
            options.strokeDashArray = lastLine.baseStrokeDashArray;
            options.strokeWidth = lastLine.strokeWidth;
            options.takeoffId = lastCircle.takeoffId;
            options.takeoffItem = lastCircle.takeoffItem;
            options.detailScaleMultiplier = lastCircle.detailScaleMultiplier;
            options.workspaceId = lastCircle.workspaceId;
            options.isIsometric = ActiveCanvas.isIsoMode;
            options.jobId = lastCircle.jobId;
            options.jobName = lastCircle.jobName;
            options.elevation = lastCircle.elevation;
            additionStarts = group.length;
            checkedDetailScale = true;
            options.counted = true;

            line = ObjectFactory.buildLine(options, startPoints);
            var lengthText = Decoration.drawLengthText('', { groupType: options.groupType });
            Decoration.attach(line, lengthText, false);
            lines.push(line);
            ActiveCanvas.foregroundCanvas.add(line);

            var connection: ObjectConnection[] = [{ attach: 'start', line: line }];

            Connection.connect(lastCircle, connection);

            lastCircle.line2 = line;
            lastCircle.line2Id = line.id;

            for (var i = 0; i < group.length - 1; i++) {
              objectsToSave.push(group[i]);
            }
            objectsToSave.push(lastCircle);
          }
        }

        if (ActiveKeys.keys.active) {
          if (ActiveKeys.keys.active.toUpperCase() === Config.keybindings['disconnect'].toUpperCase()) {
            polarActive = false;
          } else if (
            (ActiveCanvas.polarMode &&
              ActiveKeys.keys.active.toUpperCase() !== Config.keybindings['polar'].toUpperCase()) ||
            (!ActiveCanvas.polarMode &&
              ActiveKeys.keys.active.toUpperCase() === Config.keybindings['polar'].toUpperCase())
          ) {
            polarActive = true;
          } else {
            polarActive = false;
          }
        } else {
          polarActive = ActiveCanvas.polarMode;
        }

        if (!runStarted) {
          return;
        } else {
          startDraw = false;
        }

        if (line.decorations) line.showDecorations(false);

        redrawLine(event);

        if (
          ActiveKeys.keys &&
          ActiveKeys.keys.active &&
          ActiveKeys.keys.active.toUpperCase() === Config.keybindings['disconnect'].toUpperCase()
        ) {
          line.counted = false;
          line.length = 0;
        } else {
          line.counted = true;
        }
        Utilities.setObjectSpecialStyle(line);

        const lineLengths = Calculate.getScaledLineLengths(line);
        line.length = lineLengths.length;
        line.rawLength = lineLengths.rawLength;

        if (line.decorations) {
          line.updateDecorations(true);
          line.showDecorations(true);
        }
        line.setCoords();
        line.visible = true;
        ActiveCanvas.foregroundCanvas.requestRenderAll();
      } else if (line) {
        line.visible = false;
      }
    });

    function redrawLine(event: any) {
      var pointer = ActiveCanvas.foregroundCanvas.getPointer(event.e);
      var x2, y2;
      if (polarActive) {
        var points = Calculate.calculatePolarAngle(line.x1, line.y1, pointer.x, pointer.y);
        x2 = points.x2;
        y2 = points.y2;
      } else {
        x2 = pointer.x;
        y2 = pointer.y;
      }

      line.set({ x2: x2, y2: y2 }).set('scaleX', 1).set('scaleY', 1);
    }

    ActiveCanvas.foregroundCanvas.on('key:down', function (e: any) {
      if (isConnectedLine()) {
        if (e.which === Constants.KEY_CODES.Enter) {
          /* end run */
          if (ActiveRun.valid) endRun(false, true);
        } else if (e.which === Constants.KEY_CODES.Escape) {
          if (objectsToSave.length > 1) {
            e.preventDefault(); //keep esc from reaching the ticksheet
            e.stopPropagation();
            undo();
          } else {
            cancelRun(false);
          }
        } else if (e.key === Config.keybindings['disconnect']) {
          //disconnected Run
          line.counted = false;
          line.length = 0;

          if (line.decorations) {
            line.showDecorations(false);
          }

          Utilities.setObjectSpecialStyle(line);
          ActiveCanvas.foregroundCanvas.requestRenderAll();
        }
      }
    });

    ActiveCanvas.foregroundCanvas.on(Constants.EVENTS.endRun, function (e: any) {
      if (isConnectedLine()) {
        endRun(e.continueRun, false);
      }
    });

    ActiveCanvas.foregroundCanvas.on(Constants.EVENTS.setElevation, function (e: any) {
      if (isConnectedLine()) {
        setElevation(e.elevation);
      }
    });

    function setElevation(elevation: number) {
      elevationChanged = true;
      elevationChange = elevation - options.elevation;
      options.elevation = elevation;
      currentElevation = options.elevation = ActiveTool.properties.elevation = elevation; //wtf

      // show elevation indicator if the run has at least one point
      if (objectsToSave.length > 1 && objectsToSave[objectsToSave.length - 1].elevation !== elevation) {
        var crossPoint = {} as any;
        var bindInfo = {
          left: 0,
          top: 0,
          radius: 0,
          solidStroke: true,
          bindObj: {},
        };
        elevationChanged = false;
        var elevationPoint = objectsToSave[objectsToSave.length - 1];

        bindInfo.left = elevationPoint.left;
        bindInfo.top = elevationPoint.top;
        bindInfo.radius = elevationPoint.radius;
        elevationPoint.elevation = elevation;

        var indicatorStyle =
          elevationPoint.elevation > 0 ? Config.ELEVATION_INDICATOR.above : Config.ELEVATION_INDICATOR.below;
        crossPoint = Decoration.drawCrossPoint(bindInfo.left, bindInfo.top, bindInfo.radius, indicatorStyle);
        Decoration.attach(elevationPoint, crossPoint.line1, true);
        Decoration.attach(elevationPoint, crossPoint.line2, true);

        var elevationText = Decoration.drawElevationText(
          elevationPoint.elevation,
          Config.DRAWINGSCALE.drawingUoM.abbreviation,
          null
        );
        Decoration.attach(elevationPoint, elevationText, true);

        if (elevationPoint.decorations) {
          elevationPoint.visibleDecorations = true; // force to display the elevation and cross point
          elevationPoint.updateDecorations(false);
          elevationPoint.showDecorations(true, true);
          elevationPoint.visibleDecorations = false; // reset to display the elevation and cross point
        }
      }
    }

    function endRun(continueRun: boolean, runEndedFromCanvas: boolean) {
      if (objectsToSave.length > 2) {
        runStarted = false;

        for (var obj in objectsToSave) {
          if (objectsToSave.hasOwnProperty(obj)) {
            if (objectsToSave[obj].decorations) {
              objectsToSave[obj].showDecorations(false);
            }
          }
        }
        //remove extra line from last circle
        objectsToSave[objectsToSave.length - 1].removeConnection(line.id);
        ActiveCanvas.foregroundCanvas.remove(line);

        if (line.decorations) line.removeDecorations();

        if (ActiveCanvas.isIsoMode) {
          var x = 0;

          for (var i = 0; i < objectsToSave.length; i++) {
            if (objectsToSave[i].type === 'line') {
              var result = $.grep(isoLengthEntries, function (e) {
                return e.ordinal === objectsToSave[i].ordinal;
              });
              if (result.length > 0) {
                if (isNaN(result[0].value) || result[0].value === 0) {
                  lineWithoutLength = true;
                } else {
                  objectsToSave[i].isoLength = result[0].value;
                }
              } else {
                lineWithoutLength = true;
              }

              x++;
            } else {
              objectsToSave[i].isoLength = 0;
            }
          }
          if (lineWithoutLength) {
            for (var i = 0; i < objectsToSave.length; i++) {
              //if any line segments do not have a valid isoLength, the whole group will be uncounted until they enter it in the info directive.

              objectsToSave[i].counted = false;
              Utilities.setObjectSpecialStyle(objectsToSave[i]);
            }
            ActiveCanvas.foregroundCanvas.requestRenderAll();
          }
        }
        for (var c = 0; c < objectsToSave.length; c++) {
          objectsToSave[c].locked = false;
        }
        if (ActiveCanvas.adderMode) {
          ActiveCanvas.adderMode = false;
        }

        if (keyboardCapturedData) {
          objectsToSave[objectsToSave.length - 1].elevation = keyboardCapturedData;
        }

        //count the final group of objects for saving
        groupCount = Utilities.getObjectGroupCounts(objectsToSave);
        var drawingCounts = [];
        if (ActiveTool.tool.drawingCounts) drawingCounts = ActiveTool.tool.drawingCounts;

        //if continued run from previous page add a drawingCount to the first point
        if (ActiveTool.tool.continuedRun) {
          var drawingCount = {
            revisionId: ActiveCanvas.drawingId,
            drawingName: ActiveCanvas.drawingName,
            linkPointId: objectsToSave[0].id,
            groupId: options.groupId,
            length: groupCount.countedLength,
            count: groupCount.countedCount,
            segment: groupCount.countedSegments,
          };
          drawingCounts.push(drawingCount);
        }

        //if continuing run to another page add drawing count to last point
        var drawingCount2 = {};
        if (continueRun) {
          drawingCount2 = {
            revisionId: ActiveCanvas.drawingId,
            drawingName: ActiveCanvas.drawingName,
            linkPointId: objectsToSave[objectsToSave.length - 1].id,
            groupId: options.groupId,
            length: groupCount.countedLength,
            count: groupCount.countedCount,
            segment: groupCount.countedSegments,
          };
          drawingCounts.push(drawingCount2);
        }

        if (ActiveTool.tool.continuedRun) {
          //update the first point with the continued run calculated length and count if this is a continued run
          objectsToSave[0].multiDrawingLink.thisLength = groupCount.countedLength;
          objectsToSave[0].multiDrawingLink.thisCount = groupCount.countedCount;
          objectsToSave[0].multiDrawingLink.allCounts = drawingCounts;
          objectsToSave[0].supportHover = true;

          //if more than one drawing in the continued run group we need the counts

          //if not continuing the run further consume the continued run localstorage info.
          if (!continueRun)
            CallbackHandler.invoke({ name: 'runContinuedSuccessfullyCallBack', type: 'notify', data: {} });
        }

        if (continueRun) {
          //add multiDrawingLink to last circle in the run

          objectsToSave[objectsToSave.length - 1].multiDrawingLink = {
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

          objectsToSave[objectsToSave.length - 1].supportHover = true;

          var runInfo = {
            revisionId: ActiveCanvas.drawingId,
            drawingName: ActiveCanvas.drawingName,
            groupId: objectsToSave[objectsToSave.length - 1].groupId,
            drawingCount: drawingCounts,
            count: groupCount.countedCount,
            length: groupCount.countedLength,
            linkPointId: objectsToSave[objectsToSave.length - 1].id,
            layer: objectsToSave[objectsToSave.length - 1].layer,
            layerId: objectsToSave[objectsToSave.length - 1].layerId,
            styleId: objectsToSave[objectsToSave.length - 1].styleId,
            fill: objectsToSave[objectsToSave.length - 1].fill,
            baseFill: objectsToSave[objectsToSave.length - 1].baseFill,
            stroke: objectsToSave[objectsToSave.length - 1].stroke,
            baseStroke: objectsToSave[objectsToSave.length - 1].baseStroke,
            vertexStroke: objectsToSave[objectsToSave.length - 1].vertexStroke,
            baseVertexStroke: objectsToSave[objectsToSave.length - 1].baseVertexStroke,
            strokeWidth: objectsToSave[objectsToSave.length - 2].strokeWidth, //get stroke width from line to account for max line width, circle gets reduced automatically.
            groupType: 'connectedLine',
            takeoffId: objectsToSave[objectsToSave.length - 1].takeoffId,
            takeoffItem: objectsToSave[objectsToSave.length - 1].takeoffItem,
          };

          CallbackHandler.invoke({
            name: Constants.CALLBACK.continueRunCallBack,
            type: 'notify',
            data: { runInfo: runInfo },
          });
        }

        objectsToSave[objectsToSave.length - 1].line2 = null;
        objectsToSave[objectsToSave.length - 1].line2Id = -1;
        Utilities.setObjectsSelectionBehavior(objectsToSave);
        if (runEndedFromCanvas) {
          DataSerializer.saveObjects(objectsToSave, {
            isNew: false,
            unCount: false,
            notify: true,
            context: null,
            runEnded: runEndedFromCanvas,
          });
        }

        CallbackHandler.invoke({ name: Constants.CALLBACK.endRunCallBack, type: 'notify', data: {} });
        resetToolState();
        ActiveCanvas.foregroundCanvas.requestRenderAll();
      } else {
        cancelRun(!runEndedFromCanvas);
        //cant create a single point in a run
      }
    }

    ActiveCanvas.foregroundCanvas.on(Constants.EVENTS.cancelRun, function (external: any) {
      if (isConnectedLine()) {
        cancelRun(external);
      }
    });

    function undo() {
      //remove working line
      if (line && line.decorations) line.removeDecorations();
      ActiveCanvas.foregroundCanvas.remove(line);
      //set working line to last saved line

      //remove last circle and last saved line
      ActiveCanvas.foregroundCanvas.remove(objectsToSave[objectsToSave.length - 1]);
      if (objectsToSave[objectsToSave.length - 1].decorations)
        objectsToSave[objectsToSave.length - 1].removeDecorations();
      objectsToSave.pop();
      ActiveCanvas.foregroundCanvas.remove(objectsToSave[objectsToSave.length - 1]);
      if (objectsToSave[objectsToSave.length - 1].decorations)
        objectsToSave[objectsToSave.length - 1].removeDecorations();
      objectsToSave.pop();
      if (objectsToSave.length > 1) {
        line = objectsToSave[objectsToSave.length - 1].connections[1].line;
      } else if (objectsToSave.length === 1) {
        line = objectsToSave[objectsToSave.length - 1].connections[0].line;
      }
      options.ordinal = options.ordinal - 2;
      ActiveCanvas.foregroundCanvas.add(line);
      line.showDecorations(false);
      ActiveCanvas.foregroundCanvas.requestRenderAll();
      ActiveRun.run = objectsToSave;

      CallbackHandler.invoke({
        name: Constants.CALLBACK.getCurrentRunCallBack,
        type: 'notify',
        data: { currentRun: DataSerializer.serializeAllObjects(ActiveRun.run) },
      });
    }

    function cancelRun(external: boolean) {
      runStarted = false;
      if (line && line.decorations) line.removeDecorations();

      ActiveCanvas.foregroundCanvas.remove(line);

      for (var obj in objectsToSave) {
        if (objectsToSave.hasOwnProperty(obj)) {
          if (ActiveTool.tool.isAddition && obj > (additionStarts - 1).toString()) {
            //TODO verify this didnt break things
            if (objectsToSave[obj].decorations) {
              objectsToSave[obj].removeDecorations();
            }

            ActiveCanvas.foregroundCanvas.remove(objectsToSave[obj]);
          } else if (ActiveTool.tool.isAddition && obj == (additionStarts - 1).toString()) {
            objectsToSave[obj].line2 = null;
            objectsToSave[obj].line2Id = -1;
            //if addition dont erase the last vertex
          } else if (!ActiveTool.tool.isAddition) {
            if (objectsToSave[obj].decorations) objectsToSave[obj].removeDecorations();
            ActiveCanvas.foregroundCanvas.remove(objectsToSave[obj]);
          }
        }
      }

      if (ActiveCanvas.adderMode) {
        ActiveCanvas.adderMode = false;
      }
      CallbackHandler.invoke({
        name: Constants.CALLBACK.cancelRunCallBack,
        type: 'notify',
        data: { external: external, groupId: options.groupId },
      });
      resetToolState();
    }

    function resetToolState() {
      //universal
      objectsToSave.length = 0;
      lines.length = 0;
      circle = null;
      line = null;
      resetOptions(options);
      checkedDetailScale = false;
      isoLengthEntries = [];
      lineWithoutLength = false;
      additionStarts = 0;
      keyboardCapturedData = '';
      groupCount = null;
      currentElevation = 0;
      elevationChange = 0;
      ActiveTool.properties.elevation = 0;
      elevationChanged = false;
      // self.sendKeyboardInfo("clear", { category: "", isCapturing: false, capture: "" }); todo refactored out
      Utilities.resetActiveTool();
      CallbackHandler.invoke({
        name: Constants.CALLBACK.displayVerticalInputCallback,
        type: 'notify',
        data: { displayState: false },
      });
    }

    function resetOptions(options = {}) {
      return Object.assign(options, {
        groupId: '',
        groupType: 'connectedLine',
        ordinal: 0,
        counted: true,
        detailScaleMultiplier: null,
        workspaceId: '',
        elevation: 0,
        radius: 1,
        takeoffId: null,
        takeoffItem: null,
        fill: undefined,
        stroke: undefined,
        baseFill: undefined,
        baseStroke: undefined,
        strokeWidth: undefined,
        baseVertexStroke: undefined,
        vertexStroke: undefined,
        jobId: undefined,
        jobName: undefined,
        svgPath: undefined,
        width: undefined,
        height: undefined,
        baseStrokeDashArray: undefined,
        styleId: undefined,
        strokeDashArray: undefined,
        isIsometric: false,
        layer: undefined,
        layerId: undefined,
      });
    }
  }
}
