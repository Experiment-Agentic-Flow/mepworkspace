import { Injectable } from '@angular/core';
import { ActionType, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  FabricArrowAnnotation,
  FabricArrowCircleAnnotation,
  FabricArrowLineAnnotation,
  FabricArrowTriangleAnnotation,
  ObjectConnection,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { IEvent } from 'fabric/fabric-impl';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Constants from '../config/constants';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import Calculate from '../core/calculate';
import Connection from '../core/connection';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { CanvasToolHandler } from './tool.handler';

@Injectable({
  providedIn: 'root',
})
export class ArrowAnnotationToolHandler extends CanvasToolHandler {
  private runStarted = false;
  private line: FabricArrowLineAnnotation;
  private triangle: FabricArrowTriangleAnnotation;
  private circle: FabricArrowCircleAnnotation;
  private objectsToSave: FabricArrowAnnotation[] = [];

  constructor(
    private connection: Connection,
    private annotationSaveProcessor: AnnotationSaveProcessor,
    private objectFactory: ObjectFactory,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private utilities: Utilities
  ) {
    super(sharedGraphicalTakeoffFacade);
  }

  isActive(): boolean {
    return super.isActive() && this.sharedGraphicalTakeoffFacade.canvasTool()?.name === AnnotationGroupType.arrow;
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationGroupType.arrow,
    };
  }

  onMouseUp(ev: IEvent): void {
    if (this.runStarted) {
      this.utilities.moveObjectsToMainCanvas(this.objectsToSave);

      this.annotationSaveProcessor.saveAnnotationObjects(this.objectsToSave, {
        isNew: true,
        notify: false,
        context: null,
        actionType: ActionType.createGroup,
      });
      this.resetToolState();

      return;
    } else {
      this.runStarted = true;
      const pointer = this.canvas.getPointer(ev.e);
      this.options.groupId = ObjectUtils.generateGuid();

      this.line = this.objectFactory.buildLine(this.options, [
        pointer.x,
        pointer.y,
        pointer.x,
        pointer.y,
      ]) as FabricArrowLineAnnotation;
      this.line.ordinal = 2;
      this.triangle = this.objectFactory.buildTriangle(this.options, -45, 20, 20) as FabricArrowTriangleAnnotation;
      this.triangle.ordinal = 3;

      this.circle = this.objectFactory.buildCircle(
        this.options,
        this.line.x2,
        this.line.y2
      ) as FabricArrowCircleAnnotation;
      this.circle.ordinal = 1;

      const connectionStart: ObjectConnection[] = [{ attach: 'start', line: this.line, mirrorObj: this.triangle }];
      const connectionEnd: ObjectConnection[] = [{ attach: 'end', line: this.line, mirrorObj: this.circle }];

      this.connection.connect(this.circle, connectionStart);

      this.connection.connect(this.triangle, connectionEnd);

      this.canvas.add(this.line);
      this.canvas.add(this.circle);
      this.canvas.add(this.triangle);

      this.objectsToSave.push(this.triangle);
      this.objectsToSave.push(this.circle);
      this.objectsToSave.push(this.line);
    }
  }

  onMouseMove(ev: IEvent): void {
    if (!this.runStarted) {
      return;
    }

    const pointer = this.canvas.getPointer(ev.e);

    this.line.set({
      x2: pointer.x,
      y2: pointer.y,
      scaleX: 1,
      scaleY: 1,
    });

    this.triangle.set({
      left: pointer.x,
      top: pointer.y,
      scaleX: 1,
      scaleY: 1,
    });

    const angle = Calculate.lineAngle(this.line.x1, this.line.y1, this.line.x2, this.line.y2);
    this.triangle.angle = angle + 90;
    this.triangle.setCoords();
    this.line.setCoords();
    this.canvas.requestRenderAll();
  }

  onKeyDown(e) {
    if (e.which === Constants.KEY_CODES.Escape) {
      //set isExternal = true don't send message to desktop application
      //arrow is not a link annotation
      this.cancelRun({ isExternal: true });
    }
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    this.objectsToSave.forEach((objectToSave) => {
      this.canvas.remove(objectToSave);
    });

    this.resetToolState();
    this.canvas.requestRenderAll();

    return {
      isExternal: args.isExternal,
    };
  }

  protected resetToolState(): void {
    this.runStarted = false;

    this.objectsToSave.length = 0;

    super.resetToolState();
  }
}
