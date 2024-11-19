import { Injectable } from '@angular/core';
import { AnnotationGroupType, CircleStyle } from '@hcworkspace/shared/estimating/annotations/model';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FabricCircleAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Constants from '../config/constants';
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
  private mouseState: 'up' | 'down';
  private circle: FabricCircleAnnotation;
  private mouseStartCoord: { x: number; y: number };
  private checkedDetailScale = false;
  private runStarted = false;

  constructor(
    private calculate: Calculate,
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
    if (!this.runStarted) {
      this.mouseState = 'down';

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
    this.runStarted = true;
  }

  onMouseMove(event): void {
    if (this.mouseState === 'down') {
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
    if (this.runStarted) {
      this.mouseState = 'up';

      const coords = this.canvas.getPointer(event.e);
      if (coords.x === this.mouseStartCoord.x && coords.y === this.mouseStartCoord.y) {
        this.canvas.remove(this.circle);
      } else {
        this.runStarted = true;
        this.circle.setCoords();
        this.canvas.fire(Constants.EVENTS.newObjectAdded, this.circle);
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

    this.resetToolState();

    return data;
  }

  protected resetToolState(): void {
    this.circle = null;
    this.checkedDetailScale = false;
    this.runStarted = false;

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
