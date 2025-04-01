import { Injectable } from '@angular/core';
import { ActionType, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  FabricAreaTakeoffAnnotation,
  FabricPolygonAnnotation,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Constants from '../config/constants';
import Calculate from '../core/calculate';
import DataSerializer from '../core/data-serializer';
import { LocalizationUtilities } from '../core/localization-utilities';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import WorkspaceUtil from '../core/utilities.workspace';
import { CanvasToolHandler } from './tool.handler';

@Injectable({
  providedIn: 'root',
})
export class PolygonAnnotationToolHandler extends CanvasToolHandler {
  private line: fabric.Line;
  private runStarted = false;
  private readonly objectsToSave: (FabricPolygonAnnotation | FabricAreaTakeoffAnnotation)[] = [];
  private readonly objectsToRemove: fabric.Object[] = [];
  private checkedDetailScale = false;

  constructor(
    private calculate: Calculate,
    private dataSerializer: DataSerializer,
    private localizationUtilities: LocalizationUtilities,
    private objectFactory: ObjectFactory,
    private utilities: Utilities,
    private workspaceUtil: WorkspaceUtil,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    super(sharedGraphicalTakeoffFacade);
  }

  isActive(): boolean {
    const canvasToolName = this.sharedGraphicalTakeoffFacade.canvasTool()?.name;
    return (
      super.isActive() &&
      (canvasToolName === AnnotationGroupType.polygon || canvasToolName === AnnotationGroupType.areaTakeoff)
    );
  }

  onMouseUp(event) {
    if (event.e.button !== 0) {
      return;
    }
    if (this.options.groupId === '') {
      this.options.groupId = ObjectUtils.generateGuid();
    }
    this.options.groupType = this.sharedGraphicalTakeoffFacade.canvasTool()?.name;
    this.runStarted = true;

    const pointer = this.canvas.getPointer(event.e);
    const startPoint = this.canvas.getPointer(event.e);

    if (PolarUtils.isPolarActive() && this.line) {
      startPoint.x = this.line.x2;
      startPoint.y = this.line.y2;
    }

    const points = [startPoint.x, startPoint.y, pointer.x, pointer.y];

    this.options.strokeDashArray = [0, 0];

    this.line = this.objectFactory.buildLine(this.options, points);
    const vertex = this.objectFactory.buildPolyVertex(this.options, startPoint.x, startPoint.y, 5);

    this.utilities.setObjectSpecialStyle(this.line);
    this.utilities.setObjectSpecialStyle(vertex);

    if (!this.checkedDetailScale) {
      const detailScale = this.workspaceUtil.getDetailScale(vertex);
      this.options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
      this.options.workspaceId = detailScale.workspaceId;
      this.checkedDetailScale = true;
    }
    this.canvas.add(vertex);
    this.objectsToRemove.push(vertex);

    this.canvas.add(this.line);
    this.objectsToRemove.push(this.line);

    const serializesObjects = this.dataSerializer.serializeAllObjects(this.objectsToRemove);
    this.sharedGraphicalTakeoffFacade.setCurrentRunAnnotationGroup(serializesObjects);
  }

  onMouseMove(event) {
    if (!this.runStarted) {
      return;
    }

    this.canvas.remove(ActiveCanvas.line1Text);

    const pCoords = PolarUtils.getPointerOrPolarCoords(event.e, this.line.x1, this.line.y1);
    this.line.set({ x2: pCoords.x, y2: pCoords.y }).set('scaleX', 1).set('scaleY', 1);

    if (this.sharedGraphicalTakeoffFacade.loadedDrawingScale().scaleType !== ScaleType.NoScale) {
      const rawLength = Calculate.getLineLength(this.line.x1, this.line.y1, pCoords.x, pCoords.y);
      let calcLength = 0;

      if (this.options.detailScaleMultiplier) {
        calcLength = rawLength * this.options.detailScaleMultiplier;
      } else {
        calcLength = rawLength * this.sharedGraphicalTakeoffFacade.loadedDrawingScaleMultiplier();
      }

      calcLength = Math.round(calcLength * 1e2) / 1e2;
      var calcLengthFormatted = this.localizationUtilities.localizeNumber(calcLength);
      const point = Calculate.getLineCenterPoint(this.line.x1, this.line.y1, pCoords.x, pCoords.y);

      ActiveCanvas.line1Text.set({
        left: point.x,
        top: point.y,
        text: calcLengthFormatted,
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

    this.line.set({
      x2: this.objectsToRemove[0].left,
      y2: this.objectsToRemove[0].top,
    });

    this.line.setCoords();

    const polygonPoints = this.findPoints();
    const polygon = this.drawPolygon(polygonPoints) as FabricPolygonAnnotation | FabricAreaTakeoffAnnotation;

    if (this.sharedGraphicalTakeoffFacade.canvasTool().name === AnnotationGroupType.areaTakeoff) {
      const takeoffInProgress = this.sharedGraphicalTakeoffFacade.takeoffInProgress();
      const takeoffId =
        takeoffInProgress?.annotationGroupType === AnnotationGroupType.areaTakeoff ? takeoffInProgress.takeoffId : null;

      if (takeoffId) {
        (polygon as FabricAreaTakeoffAnnotation).takeoffId = takeoffId;
      }
    }

    // initially the polygon is build with coords of center as top and left
    this.canvas.add(polygon);
    polygon.setCoords();
    this.utilities.setObjectSpecialStyle(polygon);

    //clear placeholder lines
    this.canvas.remove(...this.objectsToRemove);

    this.calculate.setAndRenderPolygonPerimeter(polygon, false);
    this.calculate.setAndRenderPolygonArea(polygon, false);
    this.objectsToSave.push(polygon);

    const notify = polygon.groupType === AnnotationGroupType.areaTakeoff;

    this.dataSerializer.saveObjects(this.objectsToSave, {
      isNew: true,
      unCount: false,
      notify,
      runEnded: true,
      actionType: ActionType.groupCreated,
    });

    this.resetToolState();
    this.canvas.requestRenderAll();
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    this.runStarted = false;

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
      strokeDashArray: undefined,
      detailScaleMultiplier: null,
      workspaceId: '',
    };
  }

  private findPoints() {
    const polyPoints: { x: number; y: number }[] = [];

    this.objectsToRemove.forEach((obj) => {
      if (obj.type === 'polyVertex') {
        polyPoints.push({ x: obj.left, y: obj.top });
      }
    });

    return polyPoints;
  }

  private drawPolygon(points: { x: number; y: number }[]) {
    const polygon = this.objectFactory.buildPolygon(this.options, points);
    polygon.strokeDashArray = [0, 0];
    polygon.objectCaching = false;

    return polygon;
  }
}
