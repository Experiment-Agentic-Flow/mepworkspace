import { ObjectUtils } from '@hcworkspace/shared/annotations/util';
import _ from 'lodash';
import ActiveCanvas from '../+state/active-canvas';
import { ActiveKeys } from '../+state/active-keys';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import Constants from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';

/**
 *  Creates a collection of points used to count items on the canvas.
 *  Supports an optional SVG file path that will use that to render the point, otherwise it will default to a circle.
 *
 *  CanvasManager.init calls bindToolPointSVGGroup.
 *  Set ActiveTool.name = 'pointGroup' to activate.
 *
 *  Primary use is for the Count takeoff workflow. Each click creates a new circle the quantity of which is used to update the audit trail entry.
 *
 *  Callbacks:
 *  * self.CALLBACK.getCurrentRunCallBack
 *  * self.CALLBACK.cancelRunCallBack
 *  * self.CALLBACK.endRunCallBack
 */
export default class PointGroupTool {
  static bindToolPointGroup() {
    var isPointGroup = function () {
      return (
        ActiveTool.tool &&
        'pointGroup' === ActiveTool.tool.name &&
        ActiveKeys.keys.activeCode !== 32 &&
        ActiveMode.mode.name !== Constants.MODES.pan
      );
    };

    var runStarted;
    var objectsToSave: any[] = [];
    var additionStarts = 0;
    var additionStarted = false;
    var draggedPoint: any = null;

    const options = resetOptions();

    ActiveCanvas.canvas.on('mouse:up', function (event: any) {
      if (isPointGroup() && event.e.button === 0 && !draggedPoint) {
        options.groupId = ActiveTool.tool.groupId;

        if (ActiveTool.tool.groupId) options.groupId = ActiveTool.tool.groupId;

        if (ActiveTool.tool.takeoffId !== null && ActiveTool.tool.takeoffId !== '') {
          options.counted = true;
          options.takeoffId = ActiveTool.tool.takeoffId;
          options.takeoffItem = ActiveTool.tool.takeoffItem;
        }

        if (!options.groupId) {
          options.groupId = ObjectUtils.generateGuid();
          ActiveTool.tool.groupId = options.groupId;
        } else if (options.groupId !== '' && ActiveTool.tool.isAddition && !additionStarted) {
          var group = Selector.getObjectGroup(options.groupId);
          group = _.sortBy(group, 'ordinal');
          additionStarts = group.length;
          var lastPoint = _.last(group);
          options.ordinal = lastPoint.ordinal;
          options.fill = lastPoint.fill;
          options.stroke = lastPoint.stroke;
          options.radius = lastPoint.radius;
          options.baseFill = lastPoint.baseFill;
          options.baseStroke = lastPoint.baseStroke;
          options.baseVertexStroke = lastPoint.baseVertexStroke;
          options.vertexStroke = lastPoint.stroke;
          options.strokeWidth = lastPoint.strokeWidth;
          options.takeoffId = lastPoint.takeoffId;
          options.takeoffItem = lastPoint.takeoffItem;
          options.jobId = lastPoint.jobId;
          options.jobName = lastPoint.jobName;
          ActiveTool.tool.activeSymbolPath = lastPoint.svgPath;
          ActiveTool.tool.svgWidth = lastPoint.width;
          ActiveTool.tool.svgHeight = lastPoint.height;
          options.counted = true;

          for (var i = 0; i < group.length; i++) {
            objectsToSave.push(group[i]);
          }
          additionStarted = true;
        }
        runStarted = true;
        var pointer = ActiveCanvas.canvas.getPointer(event.e);

        options.ordinal = options.ordinal + 1;

        var svgPath = ActiveTool.tool.activeSymbolPath;
        options.svgPath = svgPath;

        if (svgPath) {
          options.width = ActiveTool.tool.svgWidth ? ActiveTool.tool.svgWidth : 100;
          options.height = ActiveTool.tool.svgHeight ? ActiveTool.tool.svgHeight : 50;

          fabric.loadSVGFromURL(svgPath, function (objects) {
            var point = ObjectFactory.buildPathGroup(options, objects, pointer);
            Utilities.setObjectSpecialStyle(point);
            point.scaleToWidth(options.width);
            point.scaleToHeight(options.height);
            ActiveCanvas.canvas.add(point);
            objectsToSave.push(point);
            ActiveRun.run = objectsToSave;
            CallbackHandler.invoke({
              name: Constants.CALLBACK.getCurrentRunCallBack,
              type: 'notify',
              data: { currentRun: DataSerializer.serializeAllObjects(ActiveRun.run) },
            });
            ActiveCanvas.canvas.requestRenderAll();
          });
        } else {
          options.width = 25;
          options.height = 25;
          var point = ObjectFactory.buildCircle(options, pointer.x, pointer.y);

          Utilities.setObjectSpecialStyle(point);
          ActiveCanvas.canvas.add(point);
          point.selectable = false;
          objectsToSave.push(point);
          ActiveRun.run = objectsToSave;
          // self.getCurrentRunCallBack();
          CallbackHandler.invoke({
            name: Constants.CALLBACK.getCurrentRunCallBack,
            type: 'notify',
            data: { currentRun: DataSerializer.serializeAllObjects(ActiveRun.run) },
          });
          ActiveCanvas.canvas.requestRenderAll();
        }
      }

      draggedPoint = null;
    });

    ActiveCanvas.canvas.on('key:down', function (e: any) {
      if (isPointGroup() && e.which === Constants.KEY_CODES.Enter) {
        if (ActiveRun.valid) endRun(true); //need to notify the outside world to end the run
      } else if (isPointGroup() && e.which === Constants.KEY_CODES.Escape) {
        if (objectsToSave.length > 1) {
          undo();
        } else {
          cancelRun(false);
        }
      }
    });

    ActiveCanvas.canvas.on(Constants.EVENTS.endRun, function () {
      if (isPointGroup()) {
        endRun(false); //command to end run came from angular
      }
    });

    ActiveCanvas.canvas.on(Constants.EVENTS.cancelRun, function (external: any) {
      if (isPointGroup()) {
        cancelRun(external);
      }
    });

    ActiveCanvas.canvas.on('object:modified', function (e) {
      if (isPointGroup()) {
        draggedPoint = e.target;
      }
    });

    function endRun(runEndedFromCanvas: boolean) {
      if (objectsToSave.length > 0) {
        runStarted = false;
        if (runEndedFromCanvas) {
          //command came from canvas, need to tell the outside world to save the data
          DataSerializer.saveObjects(objectsToSave, {
            isNew: true,
            unCount: false,
            notify: true,
            context: null,
            runEnded: runEndedFromCanvas,
          });
        }
        CallbackHandler.invoke({ name: Constants.CALLBACK.endRunCallBack, type: 'notify', data: {} });
        resetToolState();
      } else {
        cancelRun(!runEndedFromCanvas);
      }
    }

    function undo() {
      ActiveCanvas.canvas.remove(objectsToSave[objectsToSave.length - 1]);
      options.ordinal = options.ordinal - 1;
      objectsToSave.pop();
      ActiveCanvas.canvas.requestRenderAll();
      ActiveRun.run = objectsToSave;

      CallbackHandler.invoke({
        name: Constants.CALLBACK.getCurrentRunCallBack,
        type: 'notify',
        data: { currentRun: DataSerializer.serializeAllObjects(ActiveRun.run) },
      });
    }

    function cancelRun(external: boolean) {
      runStarted = false;

      for (var obj in objectsToSave) {
        if (objectsToSave.hasOwnProperty(obj)) {
          if (ActiveTool.tool.isAddition && obj < additionStarts.toString()) {
            //if addition dont erase the last vertex
          } else {
            ActiveCanvas.canvas.remove(objectsToSave[obj]);
          }
        }
      }
      CallbackHandler.invoke({
        name: Constants.CALLBACK.cancelRunCallBack,
        type: 'notify',
        data: { external: external, groupId: options.groupId },
      });
      resetToolState();
    }

    function resetToolState() {
      objectsToSave.length = 0;
      resetOptions(options);
      additionStarts = 0;
      additionStarted = false;
      Utilities.resetActiveTool();
    }

    function resetOptions(options = {}) {
      return Object.assign(options, {
        groupId: '',
        groupType: 'pointGroup',
        ordinal: 0,
        counted: true,
        radius: 3,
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
      });
    }
  }
}
