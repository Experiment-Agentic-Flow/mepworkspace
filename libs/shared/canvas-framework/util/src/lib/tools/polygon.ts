import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { CANVAS_OBJECT_GROUP_TYPE as GROUP_TYPE } from '@hcworkspace/shared/canvas-framework/model';
import { ObjectUtils } from '@hcworkspace/shared/estimating/annotations/util';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import Config from '../config/config';
import Constants, { MODES } from '../config/constants';
import Calculate from '../core/calculate';
import { CancelRunCallBackData } from '../core/callback-invoker';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { PolarUtils } from '../core/utilities.polar';
import WorkspaceUtil from '../core/utilities.workspace';
import { AnnotationTool } from './tool.annotation';

export default class PolygonTool extends AnnotationTool {
  private vertex;
  private line = null;
  private runStarted = false;
  private readonly objectsToSave: any[] = [];
  private readonly objectsToRemove: any[] = [];
  private checkedDetailScale = false;

  constructor(
    private dataSerializer: DataSerializer,
    private utilities: Utilities,
    private workspaceUtil: WorkspaceUtil
  ) {
    super();
  }

  isActive(): boolean {
    return (
      super.isActive() &&
      ActiveTool.tool &&
      (ActiveTool.tool.name === GROUP_TYPE.connectedPolygon || ActiveTool.tool.name === GROUP_TYPE.areaAnnotation)
    );
  }

  onMouseUp(event) {
    if (event.e.button !== 0 || ActiveMode.mode.name === MODES.pan) {
      return;
    }
    if (this.options.groupId === '') {
      this.options.groupId = ObjectUtils.generateGuid();
    }
    this.options.groupType = ActiveTool.tool.name;
    this.runStarted = true;
    ActiveRun.inProgress = true;

    const pointer = this.canvas.getPointer(event.e);
    const startPoint = this.canvas.getPointer(event.e);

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
    this.vertex = ObjectFactory.buildPolyVertex(this.options, startPoint.x, startPoint.y, 5);

    if (!this.checkedDetailScale) {
      const detailScale = this.workspaceUtil.getDetailScale(this.vertex);
      this.options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
      this.options.workspaceId = detailScale.workspaceId;
      this.checkedDetailScale = true;
    }
    this.canvas.add(this.vertex);
    this.objectsToRemove.push(this.vertex);

    this.canvas.add(this.line);
    this.objectsToRemove.push(this.line);

    ActiveRun.run = this.objectsToSave;
  }

  onMouseMove(event) {
    if (!this.runStarted) {
      return;
    }

    this.canvas.remove(ActiveCanvas.line1Text);

    const pCoords = PolarUtils.getPointerOrPolarCoords(event.e, this.line.x1, this.line.y1);
    this.line.set({ x2: pCoords.x, y2: pCoords.y }).set('scaleX', 1).set('scaleY', 1);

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
    if (e.which == Constants.KEY_CODES.Enter) {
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
    this.objectsToRemove.push(this.line);

    const polygonPoints = this.findPoints();
    const polygon = this.drawPolygon(polygonPoints);

    // initially the polygon is build with coords of center as top and left
    this.canvas.add(polygon);
    polygon.setCoords();
    this.utilities.setObjectSpecialStyle(polygon);

    //clear placeholder lines
    this.canvas.remove(...this.objectsToRemove);

    Calculate.setAndRenderPolygonPerimeter(polygon);
    Calculate.setAndRenderPolygonArea(polygon);
    this.objectsToSave.push(polygon);

    const notify = (polygon as any).groupType === GROUP_TYPE.areaAnnotation;

    this.dataSerializer.saveObjects(this.objectsToSave, { isNew: true, unCount: false, notify });

    this.resetToolState();
    this.canvas.requestRenderAll();
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunCallBackData {
    this.runStarted = false;
    ActiveRun.inProgress = false;

    this.canvas.remove(...this.objectsToRemove);
    this.canvas.remove(...this.objectsToSave);
    this.canvas.requestRenderAll();

    const data = {
      isExternal: args.isExternal,
      groupId: this.options.groupId,
    };

    this.resetToolState();

    return data;
  }

  protected resetToolState(): void {
    super.resetToolState();
    this.objectsToSave.length = 0;
    this.objectsToRemove.length = 0;
    this.checkedDetailScale = false;
    this.canvas.remove(ActiveCanvas.line1Text);
    this.line = null;
  }

  protected getDefaultOptions() {
    return {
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
    };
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
    const polygon = ObjectFactory.buildPolygon(this.options, pointArray);
    polygon.strokeDashArray = [0, 0];
    polygon.objectCaching = false;

    return polygon;
  }
}
