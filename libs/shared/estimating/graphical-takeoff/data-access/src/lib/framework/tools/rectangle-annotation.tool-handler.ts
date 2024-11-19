import { Injectable } from '@angular/core';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FabricRectangleAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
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
 * Draws a simple rectangle with no connecting lines. Area and perimeter are calculated and displayed.
 * @note The drawn rectangle is saved by handling the "newObjectAdded" canvas event.
 */
@Injectable({
  providedIn: 'root',
})
export class RectangleAnnotationToolHandler extends CanvasToolHandler {
  private mouseState: 'up' | 'down';
  private rectangle: FabricRectangleAnnotation;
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
    return super.isActive() && this.sharedGraphicalTakeoffFacade.canvasTool()?.name == AnnotationGroupType.rectangle;
  }

  onMouseDown(event): void {
    if (!this.runStarted) {
      this.mouseState = 'down';

      this.options.groupId = ObjectUtils.generateGuid();

      this.mouseStartCoord = this.canvas.getPointer(event.e);

      this.rectangle = this.objectFactory.buildRectangle(
        this.options,
        this.mouseStartCoord.y,
        this.mouseStartCoord.x,
        0,
        0
      ) as FabricRectangleAnnotation;

      this.utilities.setObjectSpecialStyle(this.rectangle);
      this.rectangle.setCoords();
      this.canvas.add(this.rectangle);

      if (!this.checkedDetailScale) {
        const detailScale = this.workspaceUtil.getDetailScale(this.rectangle);
        this.rectangle.detailScaleMultiplier = detailScale.detailScaleMultiplier;
        this.rectangle.workspaceId = detailScale.workspaceId;
        this.options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
        this.options.workspaceId = detailScale.workspaceId;
        this.checkedDetailScale = true;
      }

      this.runStarted = true;
    }
  }

  onMouseUp(): void {
    if (this.runStarted) {
      this.mouseState = 'up';

      if (!this.rectangle.isValidSize()) {
        this.canvas.remove(this.rectangle);
        this.canvas.requestRenderAll();

        this.resetRun();
      } else {
        this.rectangle.setCoords();

        this.canvas.fire(Constants.EVENTS.newObjectAdded, this.rectangle);

        this.resetToolState();
      }
    }
  }

  onMouseMove(event): void {
    if (this.mouseState === 'down') {
      const coords = this.canvas.getPointer(event.e);

      let width = coords.x - this.mouseStartCoord.x;
      let height = coords.y - this.mouseStartCoord.y;

      let left: number;
      let top: number;
      if (event.e.altKey) {
        left = this.mouseStartCoord.x;
        top = this.mouseStartCoord.y;
        width *= 2;
        height *= 2;
      } else {
        left = this.mouseStartCoord.x + 0.5 * width;
        top = this.mouseStartCoord.y + 0.5 * height;
      }

      this.calculate.setRectangleDimensions(this.rectangle, Math.abs(width), Math.abs(height));
      this.rectangle.set({ left, top });

      this.utilities.displayAreaAndPerimeter(this.rectangle);

      this.canvas.requestRenderAll();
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

  private resetRun() {
    this.canvas.remove(ActiveCanvas.rectangleAreaText);
    this.canvas.remove(ActiveCanvas.rectangleLengthText);

    this.rectangle = null;
    this.options.detailScaleMultiplier = 0;
    this.options.workspaceId = '';
    this.checkedDetailScale = false;
    this.runStarted = false;
  }

  protected resetToolState(): void {
    this.resetRun();
    super.resetToolState();
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: 'rectangle',
      detailScaleMultiplier: 0,
      workspaceId: '',
    };
  }
}
