import { inject, Injectable } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupType, WorkspaceDetailScale } from '@hcworkspace/shared/estimating/annotations/model';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FabricPolygonWorkspaceAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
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
import { WorkspaceAnnotationToolHandler } from './workspace-annotation.tool-handler';

@Injectable({
  providedIn: 'root',
})
export class PolygonWorkspaceAnnotationToolHandler extends WorkspaceAnnotationToolHandler {
  private readonly annotationsApi = inject(AnnotationsApi);
  private readonly fabricAnnotationConverter = inject(FabricAnnotationConverter);

  private checkedDetailScale = false;
  private line: fabric.Line;
  private objectsToRemove: fabric.Object[] = [];
  private polygon: FabricPolygonWorkspaceAnnotation = null;
  private runStarted = false;

  constructor(
    annotationSaveProcessor: AnnotationSaveProcessor,
    private cursorEventsProcessor: CursorEventsProcessor,
    private localizationUtilities: LocalizationUtilities,
    private objectFactory: ObjectFactory,
    private workspaceUtil: WorkspaceUtil,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    utilities: Utilities
  ) {
    super(annotationSaveProcessor, utilities, sharedGraphicalTakeoffFacade);
  }

  isActive(): boolean {
    return (
      super.isActive() && this.sharedGraphicalTakeoffFacade.canvasTool()?.name === AnnotationGroupType.polygonWorkspace
    );
  }

  onMouseUp(event) {
    if (event.e.button !== 0) {
      return;
    }

    if (!this.options.groupId) {
      this.options.groupId = ObjectUtils.generateGuid();
    }

    this.runStarted = true;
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

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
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
      fontSize: '20',
      fontFamily: 'Helvetica',
      fontWeight: 'normal',
      detailScaleMultiplier: undefined, // TODO: can a workspace be in another workspace? how would it work?
      workspaceId: undefined,
    };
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

  protected resetToolState() {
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
    this.canvas.requestRenderAll();

    this.checkedDetailScale = false;
    this.line = null;
    this.objectsToRemove.length = 0;
    this.polygon = null;
    this.runStarted = false;
    this.canvas.remove(ActiveCanvas.line1Text);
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

  private drawPolygon(points: { x: number; y: number }[]) {
    const polygon = this.objectFactory.buildPolygonWorkspace(this.options, points);
    polygon.strokeDashArray = [0, 0];
    polygon.objectCaching = false;

    return polygon;
  }
}
