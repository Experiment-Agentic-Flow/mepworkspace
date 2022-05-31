import { CANVAS_OBJECT_GROUP_TYPE as GROUP_TYPE, ScaleType } from '@hcworkspace/data-models/estimate-models';
import { ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import Config from '../config/config';
import Constants, { MODES } from '../config/constants';
import Calculate from '../core/calculate';
import CallbackHandler from '../core/callback-handler';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { PolarUtils } from '../core/utilities.polar';
import WorkspaceUtil from '../core/utilities.workspace';

export default class PolygonTool {
  static bindTool(dataSerializer: DataSerializer, utilities: Utilities, workspaceUtil: WorkspaceUtil) {
    const utilitiesWorkspace = workspaceUtil;
    const options = resetOptions();

    let strokeDash;
    let vertex, line;
    let runStarted = false;
    const objectsToSave = [];
    const objectsToRemove = [];
    let checkedDetailScale = false;

    const canvas = ActiveCanvas.foregroundCanvas;

    canvas.on('mouse:up', createHandler(onMouseUp));
    canvas.on('mouse:move', createHandler(onMouseMove));
    canvas.on('key:down', createHandler(onKeyDown));
    canvas.on(Constants.EVENTS.endRun, createHandler(endRun));
    canvas.on(Constants.EVENTS.cancelRun, createHandler(cancelRun));

    return;

    function onMouseUp(event) {
      if (event.e.button !== 0 || ActiveMode.mode.name === MODES.pan) {
        return;
      }

      if (options.groupId === '') {
        options.groupId = ObjectUtils.generateGuid();
      }

      options.groupType = ActiveTool.tool.name;

      runStarted = true;
      ActiveRun.inProgress = true;
      const pointer = canvas.getPointer(event.e);
      const startPoint = pointer;

      if (PolarUtils.isPolarActive() && line) {
        startPoint.x = line.x2;
        startPoint.y = line.y2;
      }

      const points = [startPoint.x, startPoint.y, pointer.x, pointer.y];

      strokeDash = [0, 0];
      options.baseStroke = ActiveTool.properties.stroke;
      options.baseFill = ActiveTool.properties.fill;
      options.baseVertexStroke = ActiveTool.properties.vertexStroke;
      options.strokeDashArray = strokeDash;
      options.stroke = options.baseVertexStroke;
      options.baseStroke = options.baseVertexStroke;

      line = ObjectFactory.buildLine(options, points);
      vertex = ObjectFactory.buildPolyVertex(options, startPoint.x, startPoint.y, 5);

      if (!checkedDetailScale) {
        const detailScale = utilitiesWorkspace.getDetailScale(vertex);
        options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
        options.workspaceId = detailScale.workspaceId;
        checkedDetailScale = true;
      }

      canvas.add(vertex);
      objectsToRemove.push(vertex);

      canvas.add(line);
      objectsToRemove.push(line);

      ActiveRun.run = objectsToSave;
    }

    function onMouseMove(event) {
      if (!runStarted) {
        return;
      }

      canvas.remove(ActiveCanvas.line1Text);

      const pCoords = PolarUtils.getPointerOrPolarCoords(event.e, line.x1, line.y1);

      line.set({ x2: pCoords.x, y2: pCoords.y }).set('scaleX', 1).set('scaleY', 1);

      if (Config.DRAWINGSCALE.scaleType !== ScaleType.NoScale) {
        const rawLength = Calculate.getLineLength(line.x1, line.y1, pCoords.x, pCoords.y);
        let calcLength = 0;
        if (options.detailScaleMultiplier) {
          calcLength = rawLength * options.detailScaleMultiplier;
        } else {
          calcLength = rawLength * Config.SCALEMULTIPLIER;
        }

        calcLength = Math.round(calcLength * 1e2) / 1e2;
        const point = Calculate.getLineCenterPoint(line.x1, line.y1, pCoords.x, pCoords.y);

        ActiveCanvas.line1Text.set({
          left: point.x,
          top: point.y,
          text: calcLength + Config.DRAWINGSCALE.drawingUoM.abbreviation,
        });
        canvas.add(ActiveCanvas.line1Text);
      }

      line.setCoords();
      canvas.requestRenderAll();
    }

    function onKeyDown(e) {
      if (e.which === Constants.KEY_CODES.Enter) {
        endRun();
      } else if (e.which === Constants.KEY_CODES.Escape) {
        cancelRun({});
      }
    }

    function endRun() {
      if (objectsToRemove.length < 5) {
        // at least 3 vertices (+2 lines) to create a polygon with area > 0
        return;
      }

      runStarted = false;
      ActiveRun.inProgress = false;

      line.set({
        x2: objectsToRemove[0].left,
        y2: objectsToRemove[0].top,
      });

      line.setCoords();
      objectsToRemove.push(line);

      const polygonPoints = findPoints();
      const polygon = drawPolygon(polygonPoints);

      // initially the polygon is build with coords of center as top and left
      canvas.add(polygon);
      polygon.setCoords();
      polygon.sendToBack();
      utilities.setObjectSpecialStyle(polygon);

      //clear placeholder lines
      canvas.remove(...objectsToRemove);

      Calculate.setAndRenderPolygonPerimeter(polygon);
      Calculate.setAndRenderPolygonArea(polygon);
      objectsToSave.push(polygon);

      const notify = (polygon as any).groupType === GROUP_TYPE.areaAnnotation;

      dataSerializer.saveObjects(objectsToSave, { isNew: true, unCount: false, notify });

      resetToolState();
      canvas.requestRenderAll();
    }

    function cancelRun(args: { isExternal?: boolean }) {
      runStarted = false;
      ActiveRun.inProgress = false;

      canvas.remove(...objectsToRemove);
      canvas.remove(...objectsToSave);

      resetToolState();
      canvas.requestRenderAll();

      CallbackHandler.invoke({
        name: CANVAS_CALLBACK_NAME.cancelRunCallBack,
        type: 'notify',
        data: { isExternal: args.isExternal, groupId: options.groupId },
      });
    }

    function resetToolState() {
      objectsToSave.length = 0;
      objectsToRemove.length = 0;
      resetOptions(options);
      checkedDetailScale = false;
      canvas.remove(ActiveCanvas.line1Text);
      Utilities.resetActiveTool();
      line = null;
    }

    function resetOptions(options = {}) {
      return Object.assign(options, {
        groupId: '',
        groupType: undefined,
        baseStroke: undefined,
        baseFill: undefined,
        baseVertexStroke: undefined,
        strokeDashArray: undefined,
        stroke: undefined,
        detailScaleMultiplier: null,
        workspaceId: '',
        fill: undefined,
      });
    }

    function findPoints() {
      const polyPoints = [];

      objectsToRemove.forEach((obj) => {
        if (obj.type === 'polyVertex') {
          polyPoints.push({ x: obj.left, y: obj.top });
        }
      });

      return polyPoints;
    }

    function drawPolygon(pointArray) {
      strokeDash = [0, 0];

      const polygon = ObjectFactory.buildPolygon(options, pointArray);
      polygon.strokeDashArray = strokeDash;
      polygon.objectCaching = false;

      return polygon;
    }

    /**
     * Creates event handler (function) for this tool.
     */
    function createHandler(handler: (args?) => void) {
      return function (eventArg: any) {
        if (
          ActiveTool.tool &&
          (ActiveTool.tool.name === GROUP_TYPE.connectedPolygon || ActiveTool.tool.name === GROUP_TYPE.areaAnnotation)
        ) {
          handler(eventArg);
        }
      };
    }
  }
}
