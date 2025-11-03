import { Injectable } from '@angular/core';
import { ActionType, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  FabricDimensionAnnotation,
  FabricDimensionLineAnnotation,
  FabricDimensionVertexAnnotation,
  ObjectConnection,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Constants from '../config/constants';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import Calculate from '../core/calculate';
import Connection from '../core/connection';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import WorkspaceUtil from '../core/utilities.workspace';
import { CanvasToolHandler } from './tool.handler';

/**
 *  Tool that measures between 2 points;
 *  set ActiveTool.name = 'dimensionLine' to activate
 *  it will use canvas scale for the measurement unless first point is placed inside a workspace with a different scale
 */
@Injectable({
  providedIn: 'root',
})
export class DimensionAnnotationToolHandler extends CanvasToolHandler {
  private runStarted = false;
  private line: FabricDimensionLineAnnotation = null;
  private endVertex: FabricDimensionVertexAnnotation = null;
  private startVertex: FabricDimensionVertexAnnotation = null;
  private readonly objectsToSave: FabricDimensionAnnotation[] = [];

  constructor(
    private connection: Connection,
    private annotationSaveProcessor: AnnotationSaveProcessor,
    private decoration: Decoration,
    private objectFactory: ObjectFactory,
    private utilities: Utilities,
    private workspaceUtil: WorkspaceUtil,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    super(sharedGraphicalTakeoffFacade);
  }

  onMouseUp(event) {
    if (event.e.button !== 0) {
      return;
    }

    if (this.runStarted) {
      this.utilities.moveObjectsToMainCanvas(this.objectsToSave);

      this.annotationSaveProcessor.saveAnnotationObjects(this.objectsToSave, {
        isNew: true,
        notify: false,
        context: null,
        actionType: ActionType.createGroup,
      });

      this.resetToolState();
      this.canvas.requestRenderAll();
      return;
    }

    this.runStarted = true;

    const pointer = this.canvas.getPointer(event.e);
    this.options.groupId = ObjectUtils.generateGuid();

    this.line = this.objectFactory.buildLine(this.options, [
      pointer.x,
      pointer.y,
      pointer.x,
      pointer.y,
    ]) as FabricDimensionLineAnnotation;
    const lengthText = this.decoration.drawLengthText('');
    this.decoration.attach(this.line, lengthText, true);
    this.canvas.add(this.line);

    this.options.lineEnding = 'doubleLine';
    this.options.ordinal = 0;
    this.startVertex = this.objectFactory.buildAmorphousVertex(
      this.options,
      this.line.x2,
      this.line.y2
    ) as FabricDimensionVertexAnnotation;
    this.canvas.add(this.startVertex);

    this.options.ordinal = 2;
    this.endVertex = this.objectFactory.buildAmorphousVertex(
      this.options,
      this.line.x1,
      this.line.y1
    ) as FabricDimensionVertexAnnotation;
    this.canvas.add(this.endVertex);

    const connectionStart: ObjectConnection[] = [{ attach: 'start', line: this.line, mirrorObj: this.endVertex }];
    const connectionEnd: ObjectConnection[] = [{ attach: 'end', line: this.line, mirrorObj: this.startVertex }];

    this.connection.connect(this.startVertex, connectionStart);
    this.connection.connect(this.endVertex, connectionEnd);

    this.objectsToSave.push(this.startVertex);
    this.objectsToSave.push(this.line);
    this.objectsToSave.push(this.endVertex);

    const detailScale = this.workspaceUtil.getDetailScale(this.startVertex);
    [this.options, this.line, this.startVertex, this.endVertex, ...this.objectsToSave].forEach((o) => {
      o.detailScaleMultiplier = detailScale.detailScaleMultiplier;
      o.workspaceId = detailScale.workspaceId;
    });
  }

  onMouseMove(event) {
    if (!this.runStarted) {
      return;
    }

    const pCoords = PolarUtils.getPointerOrPolarCoords(event.e, this.line.x1, this.line.y1);

    this.line.set({
      x2: pCoords.x,
      y2: pCoords.y,
      scaleX: 1,
      scaleY: 1,
    });

    this.endVertex.set({
      left: pCoords.x,
      top: pCoords.y,
      scaleX: 1,
      scaleY: 1,
    });

    const rawLength = Calculate.getLineLength(this.line.x1, this.line.y1, pCoords.x, pCoords.y);
    let calcLength = 0;
    if (this.options.detailScaleMultiplier) {
      calcLength = rawLength * this.options.detailScaleMultiplier;
    } else {
      calcLength = rawLength * this.sharedGraphicalTakeoffFacade.loadedDrawingScaleMultiplier();
    }

    calcLength = Math.round(calcLength * 1e2) / 1e2;
    this.line.rawLength = rawLength;
    this.line.length = calcLength;

    if ('decorations' in this.line && this.line.decorations) {
      this.line.updateDecorations(true);
      this.line.showDecorations(true);
    }

    const angle = Calculate.lineAngle(this.line.x1, this.line.y1, this.line.x2, this.line.y2);
    this.startVertex.angle = angle;
    this.endVertex.angle = angle;
    this.line.setCoords();
    this.endVertex.setCoords();
    this.canvas.requestRenderAll();
  }

  onKeyDown(e) {
    if (e.which === Constants.KEY_CODES.Escape) {
      this.cancelRun({});
    }
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    this.objectsToSave.forEach((obj) => {
      if ('decorations' in obj && obj.decorations) {
        obj.removeDecorations();
      }
      this.canvas.remove(obj);
    });

    this.resetToolState();
    this.canvas.requestRenderAll();

    return {
      isExternal: args.isExternal,
    };
  }

  protected resetToolState() {
    this.runStarted = false;
    this.objectsToSave.length = 0;
    super.resetToolState();
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationGroupType.dimension,
      ordinal: 1,
      lineEnding: '',
      detailScaleMultiplier: null,
      workspaceId: '',
    };
  }

  isActive(): boolean {
    return super.isActive() && this.sharedGraphicalTakeoffFacade.canvasTool()?.name === AnnotationGroupType.dimension;
  }
}
