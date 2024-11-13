import { Injectable } from '@angular/core';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { AnnotationGroupType, WorkspaceDetailScale } from '@hcworkspace/shared/estimating/annotations/model';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FabricRectangularWorkspaceAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { StyleConstants } from '../config/style-constants';
import { AnnotationObjectStyler } from '../core/annotation.object.styler';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { WorkspaceAnnotationToolHandler } from './workspace-annotation.tool-handler';

/**
 * Rectangle Workspace Tool:
 * Draws a simple transparent rectangle with optional label and scale.
 * Its primary purpose is to create an area on the canvas that might have a different scale than the rest of the drawing.
 */
@Injectable({
  providedIn: 'root',
})
export class RectangularWorkspaceAnnotationToolHandler extends WorkspaceAnnotationToolHandler {
  private mouseStartCoord: { x: number; y: number };
  private mouseState: 'up' | 'down';
  private rectangle: FabricRectangularWorkspaceAnnotation;
  private runStarted = false;

  constructor(
    private annotationObjectStyler: AnnotationObjectStyler,
    private annotationStylesApi: AnnotationStylesApi,
    private calculate: Calculate,
    private objectFactory: ObjectFactory,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    utilities: Utilities
  ) {
    super(utilities, sharedGraphicalTakeoffFacade);
  }

  onMouseDown(event) {
    if (!this.runStarted) {
      this.mouseState = 'down';

      this.options.groupId = ObjectUtils.generateGuid();

      const style = this.annotationStylesApi.activeStyle();
      this.options.fill = this.annotationObjectStyler.convertHexToRGBA(
        style.fillColor,
        StyleConstants.STYLE_OPTIONS.fillOpacity
      );

      this.mouseStartCoord = this.canvas.getPointer(event.e);

      this.rectangle = this.objectFactory.buildRectangleWorkspace(
        this.options,
        this.mouseStartCoord.y,
        this.mouseStartCoord.x
      );

      this.canvas.add(this.rectangle);

      this.runStarted = true;
    }
  }

  onMouseUp() {
    if (this.runStarted) {
      this.mouseState = 'up';

      if (!this.rectangle.isValidSize()) {
        this.canvas.remove(this.rectangle);
        this.canvas.requestRenderAll();

        this.resetRun();
      } else {
        this.rectangle.detailScale = this.sharedGraphicalTakeoffFacade.loadedDrawingScale() as WorkspaceDetailScale;
        this.rectangle.setCoords();

        this.endWorkspaceRun(this.rectangle);
      }
    }
  }

  onMouseMove(event) {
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
    this.mouseState = 'up';
    this.rectangle = null;
    this.runStarted = false;
  }

  protected resetToolState() {
    this.resetRun();
    super.resetToolState();
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationGroupType.rectangularWorkspace,
      fontSize: '20',
    };
  }

  isActive(): boolean {
    return (
      super.isActive() &&
      this.sharedGraphicalTakeoffFacade.canvasTool()?.name === AnnotationGroupType.rectangularWorkspace
    );
  }
}
