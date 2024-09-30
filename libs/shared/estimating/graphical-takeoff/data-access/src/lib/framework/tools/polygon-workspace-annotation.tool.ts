import { Injectable } from '@angular/core';
import { AnnotationGroupType, WorkspaceDetailScale } from '@hcworkspace/shared/estimating/annotations/model';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { FabricPolygonWorkspaceAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Constants from '../config/constants';
import Calculate from '../core/calculate';
import { CancelRunCallBackData } from '../core/callback.data';
import { LocalizationUtilities } from '../core/localization-utilities';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import WorkspaceUtil from '../core/utilities.workspace';
import { WorkspaceAnnotationToolHandler } from './workspace-annotation.tool';

@Injectable({
  providedIn: 'root',
})
export class PolygonWorkspaceAnnotationToolHandler extends WorkspaceAnnotationToolHandler {
  private checkedDetailScale = false;
  private line: fabric.Line;
  private objectsToRemove: fabric.Object[] = [];
  private polygon: FabricPolygonWorkspaceAnnotation = null;
  private runStarted = false;

  constructor(
    private localizationUtilities: LocalizationUtilities,
    private objectFactory: ObjectFactory,
    private workspaceUtil: WorkspaceUtil,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    utilities: Utilities
  ) {
    super(sharedGraphicalTakeoffFacade, utilities);
  }

  isActive(): boolean {
    return super.isActive() && ActiveTool.tool.name === AnnotationGroupType.polygonWorkspace;
  }

  onMouseUp(event) {
    if (event.e.button !== 0) {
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

    this.options.strokeDashArray = [0, 0];

    this.line = this.objectFactory.buildLine(this.options, points);
    const vertex = this.objectFactory.buildPolyVertex(this.options, startPoint.x, startPoint.y, 5);

    this.canvas.add(vertex);
    this.objectsToRemove.push(vertex);

    this.canvas.add(this.line);
    this.objectsToRemove.push(this.line);

    this.utilities.setObjectSpecialStyle(this.line);
    this.utilities.setObjectSpecialStyle(vertex);
  }

  onMouseMove(event) {
    if (!this.runStarted) {
      return;
    }

    this.canvas.remove(ActiveCanvas.line1Text);

    const pCoords = PolarUtils.getPointerOrPolarCoords(event.e, this.line.x1, this.line.y1);
    this.line.set({ x2: pCoords.x, y2: pCoords.y, scaleX: 1, scaleY: 1 });

    this.decorateLineWithLengthText();

    this.line.setCoords();
    this.canvas.requestRenderAll();
  }

  private decorateLineWithLengthText() {
    if (this.sharedGraphicalTakeoffFacade.loadedDrawingScale().scaleType === ScaleType.NoScale) {
      return;
    }

    const { x1, y1, x2, y2 } = this.line;

    if (!this.checkedDetailScale) {
      const detailScale = this.workspaceUtil.getDetailScale(this.line);
      this.options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
      this.options.workspaceId = detailScale.workspaceId;
      this.checkedDetailScale = true;
    }

    const rawLength = Calculate.getLineLength(x1, y1, x2, y2);
    let calcLength: number;
    if (this.options.detailScaleMultiplier) {
      calcLength = rawLength * this.options.detailScaleMultiplier;
    } else {
      calcLength = rawLength * this.sharedGraphicalTakeoffFacade.loadedDrawingScaleMultiplier();
    }

    calcLength = Math.round(calcLength * 1e2) / 1e2;
    var calcLengthFormatted = this.localizationUtilities.localizeNumber(calcLength);
    const point = Calculate.getLineCenterPoint(x1, y1, x2, y2);

    ActiveCanvas.line1Text.set({
      left: point.x,
      top: point.y,
      text: calcLengthFormatted,
    });
    this.canvas.add(ActiveCanvas.line1Text);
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

    this.polygon.detailScale = this.sharedGraphicalTakeoffFacade.loadedDrawingScale() as WorkspaceDetailScale;

    // initially the polygon is build with coords of center as top and left
    this.canvas.add(this.polygon);
    this.polygon.setCoords();
    this.utilities.setObjectSpecialStyle(this.polygon);

    //clear placeholder lines
    this.canvas.remove(...this.objectsToRemove);

    this.endWorkspaceRun(this.polygon);
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunCallBackData {
    ActiveRun.inProgress = false;

    this.canvas.remove(...this.objectsToRemove);
    this.canvas.requestRenderAll();

    const data = {
      isExternal: args.isExternal,
      groupId: this.options.groupId,
    };

    this.resetToolState();

    return data;
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationGroupType.polygonWorkspace,
      label: 'Polygon Workspace',
      fontSize: 20,
      fontFamily: 'Helvetica',
      fontWeight: 'normal',
      detailScaleMultiplier: undefined, // TODO: can a workspace be in another workspace? how would it work?
      workspaceId: undefined,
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
    const polygon = this.objectFactory.buildPolygonWorkspace(this.options, pointArray);
    polygon.strokeDashArray = [0, 0];
    polygon.objectCaching = false;

    return polygon;
  }
}
