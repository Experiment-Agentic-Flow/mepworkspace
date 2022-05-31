import { ScaleType } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import Config from '../config/config';
import Constants, { MODES } from '../config/constants';
import Calculate from '../core/calculate';
import CallbackHandler from '../core/callback-handler';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { PolarUtils } from '../core/utilities.polar';
import WorkspaceUtil from '../core/utilities.workspace';
import WorkspaceTool from './workspace';

export class PolygonWorkspaceTool extends WorkspaceTool {
  private checkedDetailScale = false;
  private line = null;
  private objectsToRemove = [];
  private polygon = null;
  private runStarted = false;

  constructor(protected utilities: Utilities, private workspaceUtil: WorkspaceUtil) {
    super(utilities);
  }

  isActive(): boolean {
    return ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.polygonWorkspace;
  }

  onMouseUp(event) {
    if (event.e.button !== 0 || ActiveMode.mode.name === MODES.pan) {
      return;
    }

    if (!this.options.groupId) {
      this.options.groupId = ObjectUtils.generateGuid();
    }

    this.runStarted = true;
    ActiveRun.inProgress = true;
    const pointer = this.canvas.getPointer(event.e);
    const startPoint = pointer;

    if (PolarUtils.isPolarActive() && this.line) {
      startPoint.x = this.line.x2;
      startPoint.y = this.line.y2;
    }

    let points = [startPoint.x, startPoint.y, pointer.x, pointer.y];

    this.options.baseStroke = ActiveTool.properties.stroke;
    this.options.baseFill = ActiveTool.properties.fill;
    this.options.baseVertexStroke = ActiveTool.properties.vertexStroke;
    this.options.strokeDashArray = [0, 0];
    this.options.stroke = this.options.baseVertexStroke;
    this.options.baseStroke = this.options.baseVertexStroke;

    this.line = ObjectFactory.buildLine(this.options, points);
    const vertex = ObjectFactory.buildPolyVertex(this.options, startPoint.x, startPoint.y, 5) as any;

    if (!this.checkedDetailScale) {
      const detailScale = this.workspaceUtil.getDetailScale(vertex);
      this.options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
      this.options.workspaceId = detailScale.workspaceId;
      this.checkedDetailScale = true;

      this.line.detailScaleMultiplier = this.options.detailScaleMultiplier;
      this.line.workspaceId = this.options.workspaceId;
      vertex.detailScaleMultiplier = this.options.detailScaleMultiplier;
      vertex.workspaceId = this.options.workspaceId;
    }

    this.canvas.add(vertex);
    this.objectsToRemove.push(vertex);

    this.canvas.add(this.line);
    this.objectsToRemove.push(this.line);
  }

  onMouseMove(event) {
    if (!this.runStarted) {
      return;
    }

    this.canvas.remove(ActiveCanvas.line1Text);

    const pCoords = PolarUtils.getPointerOrPolarCoords(event.e, this.line.x1, this.line.y1);

    this.line.set({ x2: pCoords.x, y2: pCoords.y, scaleX: 1, scaleY: 1 });

    if (Config.DRAWINGSCALE.scaleType !== ScaleType.NoScale) {
      const rawLength = Calculate.getLineLength(this.line.x1, this.line.y1, pCoords.x, pCoords.y);
      let calcLength = 0;
      if (this.options.detailScaleMultiplier) {
        calcLength = rawLength * this.options.detailScaleMultiplier;
      } else {
        calcLength = rawLength * Config.SCALEMULTIPLIER;
      }

      calcLength = Math.round(calcLength * 1e2) / 1e2;
      const point = Calculate.getLineCenterPoint(this.line.x1, this.line.y1, pCoords.x, pCoords.y);

      ActiveCanvas.line1Text.set({
        left: point.x,
        top: point.y,
        text: calcLength + Config.DRAWINGSCALE.drawingUoM.abbreviation,
      });
      this.canvas.add(ActiveCanvas.line1Text);
    }

    this.line.setCoords();
    this.canvas.requestRenderAll();
  }

  onKeyDown(e) {
    if (e.which === Constants.KEY_CODES.Enter) {
      this.endRun();
    } else if (e.which === Constants.KEY_CODES.Escape) {
      this.cancelRun({ isExternal: false });
    }
  }

  endRun() {
    if (this.objectsToRemove.length < 5) {
      // at least 3 vertices (+2 lines) to create a polygon with area > 0
      return;
    }

    this.runStarted = false;
    ActiveRun.inProgress = false;

    this.line.set({
      x2: this.objectsToRemove[0].left,
      y2: this.objectsToRemove[0].top,
    });

    this.line.setCoords();

    const polygonPoints = this.findPoints();
    this.polygon = this.drawPolygon(polygonPoints);

    this.polygon.detailScale = Config.DRAWINGSCALE;

    // initially the polygon is build with coords of center as top and left
    this.canvas.add(this.polygon);
    this.polygon.setCoords();
    this.utilities.setObjectSpecialStyle(this.polygon);

    //clear placeholder lines
    this.canvas.remove(...this.objectsToRemove);

    this.endWorkspaceRun(this.polygon);
  }

  cancelRun(args: { isExternal?: boolean }) {
    ActiveRun.inProgress = false;

    this.canvas.remove(...this.objectsToRemove);
    this.canvas.requestRenderAll();

    CallbackHandler.invoke({
      name: CANVAS_CALLBACK_NAME.cancelRunCallBack,
      type: 'notify',
      data: { isExternal: args.isExternal, groupId: this.options.groupId },
    });

    this.resetToolState();
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationsConstants.GROUP_TYPE.polygonWorkspace,
      label: 'Polygon Workspace',
      fontSize: 20,
      fontFamily: 'Helvetica',
      fontWeight: 'normal',
    };
  }

  protected resetToolState() {
    this.checkedDetailScale = false;
    this.line = null;
    this.objectsToRemove.length = 0;
    this.polygon = null;
    this.runStarted = false;

    this.canvas.remove(ActiveCanvas.line1Text);

    super.resetToolState();
  }

  private findPoints() {
    const polyPoints = [];

    this.objectsToRemove.forEach((obj) => {
      if (obj.type === 'polyVertex') {
        polyPoints.push({ x: obj.left, y: obj.top });
      }
    });

    return polyPoints;
  }

  private drawPolygon(pointArray) {
    const polygon = ObjectFactory.buildPolygonWorkspace(this.options, pointArray);
    polygon.strokeDashArray = [0, 0];
    polygon.objectCaching = false;

    return polygon;
  }
}
