import { inject, Injectable } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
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
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import Calculate from '../core/calculate';
import { FabricAnnotationConverter } from '../core/fabric-annotation-converter';
import { LocalizationUtilities } from '../core/localization-utilities';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import WorkspaceUtil from '../core/utilities.workspace';
import { CursorEventsProcessor } from '../events/cursor-events.processor';
import { CanvasToolHandler } from './tool.handler';

@Injectable({
  providedIn: 'root',
})
export class PolygonAnnotationToolHandler extends CanvasToolHandler {
  private readonly annotationsApi = inject(AnnotationsApi);
  private readonly fabricAnnotationConverter = inject(FabricAnnotationConverter);

  private line: fabric.Line;
  private runStarted = false;
  private readonly objectsToSave: (FabricPolygonAnnotation | FabricAreaTakeoffAnnotation)[] = [];
  private readonly objectsToRemove: fabric.Object[] = [];
  private checkedDetailScale = false;

  constructor(
    private calculate: Calculate,
    private cursorEventsProcessor: CursorEventsProcessor,
    private annotationSaveProcessor: AnnotationSaveProcessor,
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

    this.setCurrentAnnotationGroup();
  }

  onMouseMove(event) {
    if (!this.runStarted) {
      return;
    }

    const pointer = this.canvas.getPointer(event);

    this.moveToPointer(pointer);
  }

  private moveToPointer(pointer: { x: number; y: number }) {
    if (!this.line) {
      return;
    }

    this.canvas.remove(ActiveCanvas.line1Text);

    this.redrawLine(pointer);

    this.decorateLineWithLengthText();

    this.line.setCoords();
    this.canvas.requestRenderAll();
  }

  private redrawLine(pointer: { x: number; y: number }) {
    if (!this.line) {
      return;
    }
    const lineStartX = this.line.x1;
    const lineStartY = this.line.y1;

    const pCoords = PolarUtils.getPolarCoords(pointer, lineStartX, lineStartY);

    this.line.set({ x2: pCoords.x, y2: pCoords.y, scaleX: 1, scaleY: 1 });
  }

  private decorateLineWithLengthText() {
    if (this.sharedGraphicalTakeoffFacade.loadedDrawingScale().scaleType === ScaleType.NoScale) {
      return;
    }

    const { x1, y1, x2, y2 } = this.line;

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
    const polygon = this.drawPolygon(polygonPoints);

    if (polygon.groupType === AnnotationGroupType.areaTakeoff) {
      const takeoffInProgress = this.sharedGraphicalTakeoffFacade.takeoffInProgress();
      const takeoffId =
        takeoffInProgress?.annotationGroupType === AnnotationGroupType.areaTakeoff ? takeoffInProgress.takeoffId : null;

      if (takeoffId) {
        polygon.takeoffId = takeoffId;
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

    this.utilities.moveObjectsToMainCanvas(this.objectsToSave);

    this.annotationSaveProcessor.saveAnnotationObjects(this.objectsToSave, {
      isNew: true,
      notify,
      runEnded: true,
      actionType: ActionType.createGroup,
    });

    this.resetToolState();
    this.canvas.requestRenderAll();
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    this.runStarted = false;

    const data = {
      isExternal: args.isExternal,
      groupId: this.options.groupId,
    };

    this.resetToolState();

    return data;
  }

  undoInRun(): void {
    if (this.objectsToRemove.length < 2) {
      this.cancelRun({ isExternal: false });
      return;
    }

    const lastLine = this.objectsToRemove.pop();
    const lastVertex = this.objectsToRemove.pop();

    ObjectUtils.destroy(lastLine);
    ObjectUtils.destroy(lastVertex);
    if (this.objectsToRemove.length >= 2) {
      this.line = this.objectsToRemove[this.objectsToRemove.length - 1] as fabric.Line;
      this.moveToPointer(this.cursorEventsProcessor.getMostRecentPointer());
    } else {
      this.resetRun();
    }

    this.setCurrentAnnotationGroup();
  }

  protected resetToolState(): void {
    super.resetToolState();
    this.resetRun();
  }

  private setCurrentAnnotationGroup() {
    if (this.objectsToRemove.length >= 5) {
      // at least 3 vertices (+2 lines) to create a polygon with area > 0

      const polygonPoints = this.findPoints();
      const polygon = this.drawPolygon(polygonPoints);

      const currentGroup = this.fabricAnnotationConverter.toAnnotationGroups([polygon])[0];
      this.annotationsApi.setCurrentAnnotationGroup(currentGroup);
    } else {
      this.annotationsApi.resetCurrentAnnotationGroup();
    }
  }

  private resetRun(): void {
    this.canvas.remove(...this.objectsToRemove);
    this.canvas.remove(...this.objectsToSave);
    this.canvas.requestRenderAll();

    this.objectsToSave.length = 0;
    this.objectsToRemove.length = 0;

    this.checkedDetailScale = false;
    this.canvas.remove(ActiveCanvas.line1Text);
    this.line = null;
    this.runStarted = false;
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

    return polygon as FabricPolygonAnnotation | FabricAreaTakeoffAnnotation;
  }
}
