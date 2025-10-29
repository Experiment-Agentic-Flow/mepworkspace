import { Injectable } from '@angular/core';
import { ActionType, AnnotationGroupType, CircleStyle } from '@hcworkspace/shared/estimating/annotations/model';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FabricCircleAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import WorkspaceUtil from '../core/utilities.workspace';
import { CanvasToolHandler } from './tool.handler';

/**
 * Draws a simple circle with no connecting lines. Circle area and perimeter are calculated and displayed.
 * @remarks circle is saved handling the "newObjectAdded" event.
 */
@Injectable({
  providedIn: 'root',
})
export class CircleAnnotationToolHandler extends CanvasToolHandler {
  private circle: FabricCircleAnnotation;
  private mouseStartCoord: { x: number; y: number };
  private checkedDetailScale = false;

  constructor(
    private calculate: Calculate,
    private annotationSaveProcessor: AnnotationSaveProcessor,
    private objectFactory: ObjectFactory,
    private utilities: Utilities,
    private workspaceUtil: WorkspaceUtil,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    super(sharedGraphicalTakeoffFacade);
  }

  isActive(): boolean {
    return super.isActive() && this.sharedGraphicalTakeoffFacade.canvasTool()?.name === AnnotationGroupType.circle;
  }

  onMouseDown(event): void {
    if (!this.circle) {
      this.mouseStartCoord = this.canvas.getPointer(event.e);
      this.options.groupId = ObjectUtils.generateGuid();

      this.circle = this.objectFactory.buildCircle(
        this.options,
        this.mouseStartCoord.x,
        this.mouseStartCoord.y
      ) as FabricCircleAnnotation;

      this.utilities.setObjectSpecialStyle(this.circle);
      this.circle.setCoords();
      this.canvas.add(this.circle);

      if (!this.checkedDetailScale) {
        const detailScale = this.workspaceUtil.getDetailScale(this.circle);
        this.circle.detailScaleMultiplier = detailScale.detailScaleMultiplier;
        this.circle.workspaceId = detailScale.workspaceId;
        this.options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
        this.options.workspaceId = detailScale.workspaceId;
        this.checkedDetailScale = true;
      }
    }
  }

  onMouseMove(event): void {
    if (this.circle) {
      const coords = this.canvas.getPointer(event.e);
      const radius = Math.abs(this.mouseStartCoord.x - coords.x);
      this.calculate.setCircleDimensions(this.circle, radius);

      this.utilities.displayAreaAndPerimeter(this.circle);
      this.utilities.setObjectSpecialStyle(this.circle);
      this.circle.setCoords();
      this.canvas.requestRenderAll();
    }
  }

  onMouseUp(event): void {
    if (this.circle) {
      const coords = this.canvas.getPointer(event.e);
      if (coords.x === this.mouseStartCoord.x && coords.y === this.mouseStartCoord.y) {
        this.canvas.remove(this.circle);
      } else {
        this.circle.setCoords();
        this.utilities.moveToMainCanvas(this.circle);

        this.annotationSaveProcessor.saveAnnotationObjects([this.circle], {
          isNew: true,
          notify: true,
          context: null,
          actionType: ActionType.createGroup,
        });

        this.canvas.remove(ActiveCanvas.circleAreaText);
        this.canvas.remove(ActiveCanvas.circleLengthText);
        this.resetToolState();
      }
    }
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    const data = {
      isExternal: args.isExternal,
      groupId: this.options.groupId,
    };

    this.circle?.canvas?.remove(this.circle);
    this.resetToolState();
    this.canvas.requestRenderAll();

    return data;
  }

  protected resetToolState(): void {
    ActiveCanvas.circleAreaText.canvas?.remove(ActiveCanvas.circleAreaText);
    ActiveCanvas.circleLengthText.canvas?.remove(ActiveCanvas.circleLengthText);

    this.circle = null;
    this.checkedDetailScale = false;

    super.resetToolState();
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: 'circle',
      detailScaleMultiplier: 0,
      workspaceId: '',
      circleStyle: CircleStyle.circle,
    };
  }
}
