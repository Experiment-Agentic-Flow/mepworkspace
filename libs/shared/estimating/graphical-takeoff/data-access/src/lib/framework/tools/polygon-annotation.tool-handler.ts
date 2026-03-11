import { inject, Injectable } from '@angular/core';
import { ActionType, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  FabricAreaTakeoffAnnotation,
  FabricPolygonAnnotation,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import Constants from '../config/constants';
import { AnnotationSaveProcessor } from '../core/annotation-save-processor';
import Calculate from '../core/calculate';
import { LocalizationUtilities } from '../core/localization-utilities';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import WorkspaceUtil from '../core/utilities.workspace';
import { CursorEventsProcessor } from '../events/cursor-events.processor';
import { FabricAnnotationUtils } from '../utils/fabric-annotation-utils';
import { PolygonUtils } from '../utils/polygon-utils';
import { CanvasToolHandler } from './tool.handler';

@Injectable({
  providedIn: 'root',
})
export class PolygonAnnotationToolHandler extends CanvasToolHandler {
  private readonly annotationSaveProcessor = inject(AnnotationSaveProcessor);
  private readonly calculate = inject(Calculate);
  private readonly cursorEventsProcessor = inject(CursorEventsProcessor);
  private readonly fabricAnnotationUtils = inject(FabricAnnotationUtils);
  private readonly localizationUtilities = inject(LocalizationUtilities);
  private readonly objectFactory = inject(ObjectFactory);
  private readonly polygonUtils = inject(PolygonUtils);
  private readonly utilities = inject(Utilities);
  private readonly workspaceUtil = inject(WorkspaceUtil);

  private line: fabric.Line;
  private runStarted = false;
  private readonly objectsToRemove: fabric.Object[] = [];
  private checkedDetailScale = false;
  private polygon: FabricPolygonAnnotation | FabricAreaTakeoffAnnotation;
  private readonly points: fabric.Point[] = [];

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
    const vertex = this.objectFactory.buildPolyVertex(startPoint.x, startPoint.y);

    this.utilities.setObjectSpecialStyle(this.line);

    if (!this.checkedDetailScale) {
      const detailScale = this.workspaceUtil.getDetailScale(vertex);
      this.options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
      this.options.workspaceId = detailScale.workspaceId;
      this.checkedDetailScale = true;
    }
    this.canvas.add(vertex);
    this.objectsToRemove.push(vertex);
    this.points.push(new fabric.Point(startPoint.x, startPoint.y));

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

    this.updatePolygon(this.points.concat([new fabric.Point(this.line.x2, this.line.y2)]));

    this.canvas.requestRenderAll();
  }

  private updatePolygon(points: fabric.Point[]) {
    if (points.length < 2) {
      this.canvas.remove(this.polygon);
      this.polygon = undefined;
    } else {
      if (this.polygon) {
        this.polygon.points = points;
        this.polygonUtils.setPolygonPositionBasedOnPoints(this.polygon);
      } else {
        this.polygon = this.drawPolygon();
        this.utilities.setObjectSpecialStyle(this.polygon);
        this.canvas.add(this.polygon);
      }
    }
  }

  private redrawLine(pointer: { x: number; y: number }) {
    if (!this.line) {
      return;
    }
    const lineStartX = this.line.x1;
    const lineStartY = this.line.y1;

    const pCoords = PolarUtils.getPolarCoords(pointer, lineStartX, lineStartY);

    this.line.set({ x2: pCoords.x, y2: pCoords.y, scaleX: 1, scaleY: 1 });
    this.line.setCoords();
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

  private setCurrentAnnotationGroup() {
    if (!this.canEndRun()) {
      this.fabricAnnotationUtils.setCurrentAnnotationGroup([]);
      return;
    }

    this.updatePolygon(this.points);
    this.calculate.setAndRenderPolygonPerimeter(this.polygon, false);
    this.calculate.setAndRenderPolygonArea(this.polygon, false);

    this.fabricAnnotationUtils.setCurrentAnnotationGroup([this.polygon]);
  }

  private canEndRun() {
    return this.points.length >= 3;
  }

  endRun() {
    if (!this.canEndRun()) {
      return;
    }

    this.runStarted = false;

    this.line.set({
      x2: this.objectsToRemove[0].left,
      y2: this.objectsToRemove[0].top,
    });
    this.line.setCoords();

    if (this.polygon.groupType === AnnotationGroupType.areaTakeoff) {
      const takeoffInProgress = this.sharedGraphicalTakeoffFacade.takeoffInProgress();
      const takeoffId =
        takeoffInProgress?.annotationGroupType === AnnotationGroupType.areaTakeoff ? takeoffInProgress.takeoffId : null;

      if (takeoffId) {
        this.polygon.takeoffId = takeoffId;
      }
    }

    this.canvas.remove(...this.objectsToRemove);

    // rebuilding polygon from points because on mouse move we added an extra point at cursor position
    this.polygon.points = [...this.points];
    this.polygonUtils.setPolygonPositionBasedOnPoints(this.polygon);

    this.utilities.moveToMainCanvas(this.polygon);

    this.annotationSaveProcessor.saveAnnotationObjects([this.polygon], {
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
    this.points.pop();

    ObjectUtils.destroy(lastLine);
    ObjectUtils.destroy(lastVertex);

    this.line = this.objectsToRemove[this.objectsToRemove.length - 1] as fabric.Line;
    this.setCurrentAnnotationGroup();
    if (this.objectsToRemove.length >= 2) {
      this.moveToPointer(this.cursorEventsProcessor.getMostRecentPointer());
    } else {
      this.resetRun();
    }
  }

  protected resetToolState(): void {
    super.resetToolState();
    this.resetRun();
  }

  private resetRun(): void {
    this.canvas.remove(this.polygon);
    this.polygon = undefined;

    this.canvas.remove(...this.objectsToRemove);
    this.canvas.requestRenderAll();

    this.objectsToRemove.length = 0;
    this.points.length = 0;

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

  private drawPolygon() {
    const polygon = this.objectFactory.buildPolygon(this.options, [...this.points]);
    polygon.strokeDashArray = [0, 0];
    polygon.objectCaching = false;

    return polygon as FabricPolygonAnnotation | FabricAreaTakeoffAnnotation;
  }
}
