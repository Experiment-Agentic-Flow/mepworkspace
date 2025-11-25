import { inject, Injectable } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { ActionType, AnnotationGroupType, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FabricAvoidanceAreaAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@jsverse/transloco';
import { fabric } from 'fabric';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Constants from '../config/constants';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import { FabricAnnotationConverter } from '../core/fabric-annotation-converter';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import { CursorEventsProcessor } from '../events/cursor-events.processor';
import { CanvasToolHandler } from './tool.handler';

@Injectable({
  providedIn: 'root',
})
export class AvoidanceAreaAnnotationToolHandler extends CanvasToolHandler {
  private readonly annotationsApi = inject(AnnotationsApi);
  private readonly fabricAnnotationConverter = inject(FabricAnnotationConverter);

  private line: fabric.Line;
  private runStarted = false;
  private readonly objectsToRemove: fabric.Line[] = [];

  constructor(
    private annotationSaveProcessor: AnnotationSaveProcessor,
    private cursorEventsProcessor: CursorEventsProcessor,
    private objectFactory: ObjectFactory,
    private translocoService: TranslocoService,
    private utilities: Utilities,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    super(sharedGraphicalTakeoffFacade);
  }

  isActive(): boolean {
    const canvasToolName = this.sharedGraphicalTakeoffFacade.canvasTool()?.name;
    return super.isActive() && canvasToolName === AnnotationGroupType.avoidanceArea;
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

    if (PolarUtils.isPolarActive() && this.line) {
      pointer.x = this.line.x2;
      pointer.y = this.line.y2;
    }

    const points = [pointer.x, pointer.y, pointer.x, pointer.y];

    this.options.strokeDashArray = [0, 0];

    this.line = this.objectFactory.buildLine(this.options, points);
    this.utilities.setObjectSpecialStyle(this.line);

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

    this.redrawLine(pointer);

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

  onKeyDown(e) {
    if (e.which == Constants.KEY_CODES.Enter) {
      this.endRun();
    } else if (e.which === Constants.KEY_CODES.Escape) {
      this.cancelRun({ isExternal: false });
    }
  }

  endRun() {
    if (this.objectsToRemove.length < 3) {
      // at least 3 lines to create a polygon
      return;
    }

    this.line.set({
      x2: this.objectsToRemove[0].x1,
      y2: this.objectsToRemove[0].y1,
    });

    this.line.setCoords();

    const polygonPoints = this.findPoints();
    const polygon = this.drawPolygon(polygonPoints);
    polygon.type = AnnotationType.avoidanceArea;
    polygon.groupType = AnnotationGroupType.avoidanceArea;

    // initially the polygon is build with coords of center as top and left
    this.canvas.add(polygon);
    polygon.setCoords();
    this.utilities.setObjectSpecialStyle(polygon);

    this.utilities.moveObjectsToMainCanvas([polygon]);

    this.annotationSaveProcessor.saveAnnotationObjects([polygon], {
      isNew: true,
      notify: false,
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

    ObjectUtils.destroy(lastLine);

    this.line = this.objectsToRemove[this.objectsToRemove.length - 1] as fabric.Line;
    this.moveToPointer(this.cursorEventsProcessor.getMostRecentPointer());

    this.setCurrentAnnotationGroup();
  }

  protected resetToolState(): void {
    super.resetToolState();
    this.resetRun();
  }

  private resetRun(): void {
    this.canvas.remove(...this.objectsToRemove);
    this.canvas.requestRenderAll();

    this.objectsToRemove.length = 0;

    this.line = null;
    this.runStarted = false;
  }

  private setCurrentAnnotationGroup() {
    if (this.objectsToRemove.length >= 3) {
      // at least 3 lines to create a polygon

      const polygonPoints = this.findPoints();
      const polygon = this.drawPolygon(polygonPoints);

      const currentGroup = this.fabricAnnotationConverter.toAnnotationGroups([polygon])[0];
      this.annotationsApi.setCurrentAnnotationGroup(currentGroup);
    } else {
      this.annotationsApi.resetCurrentAnnotationGroup();
    }
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: undefined,
      strokeDashArray: undefined,
    };
  }

  private findPoints() {
    const polyPoints: { x: number; y: number }[] = [];

    this.objectsToRemove.forEach((line) => {
      polyPoints.push({ x: line.x2, y: line.y2 });
    });

    return polyPoints;
  }

  private drawPolygon(points: { x: number; y: number }[]) {
    const polygon = this.objectFactory.buildAvoidanceArea(this.options, points);
    polygon.strokeDashArray = [0, 0];

    return polygon;
  }
}
