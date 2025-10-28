import { Injectable } from '@angular/core';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  FabricManualDrawingAlignPoint,
  MiscFabricGroupType,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import { ObjectFactory } from '../core/object-factory';
import { ObjectUtils } from '../core/utilities.object';
import { CanvasToolHandler } from './tool.handler';

@Injectable({
  providedIn: 'root',
})
export class ManualDrawingAlignToolHandler extends CanvasToolHandler {
  constructor(
    private annotationSaveProcessor: AnnotationSaveProcessor,
    private objectFactory: ObjectFactory,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    super(sharedGraphicalTakeoffFacade);
  }

  onMouseUp(event) {
    if (event.e.button !== 0) {
      return;
    }
    if (!ActiveCanvas.manualAlignStep) {
      return;
    }

    const pointsForThisStep = this.getPointsInCurrentManualAlignStep();

    if (pointsForThisStep.length < 2) {
      const pCoords = this.canvas.getPointer(event.e);

      // this asset path must be set up to for the app in project.json
      const svgPath = '/assets/estimation/images/gps_fixed.svg';

      // TODO: reuse SvgRenderer https://jira.trimble.tools/browse/HON-14546
      fabric.loadSVGFromURL(svgPath, (objects) => {
        const point = this.objectFactory.buildPathGroup(
          this.options,
          objects,
          pCoords
        ) as FabricManualDrawingAlignPoint;
        point.scaleToWidth(25);
        point.scaleToHeight(25);
        point.name = ActiveCanvas.manualAlignStep;
        this.canvas.add(point);
        pointsForThisStep.push(point);

        // setting active run to the current points on the current manual align step, so active run can be used on undo
        const serializesObjects = this.annotationSaveProcessor.serializeAllObjects(pointsForThisStep);
        this.sharedGraphicalTakeoffFacade.setCurrentRunAnnotationGroup(serializesObjects);
        this.canvas.requestRenderAll();
      });
    }
  }

  private getPointsInCurrentManualAlignStep(): FabricManualDrawingAlignPoint[] {
    const currentPoints = this.canvas.getObjects();
    return currentPoints.filter(
      (point) => point.name === ActiveCanvas.manualAlignStep
    ) as FabricManualDrawingAlignPoint[];
  }

  isActive(): boolean {
    return (
      super.isActive() &&
      this.sharedGraphicalTakeoffFacade.canvasTool()?.name === MiscFabricGroupType.manualDrawingAlign
    );
  }

  endRun() {
    this.cancelRun({ isExternal: false });
  }

  undoInRun() {
    const pointsForThisStep = this.getPointsInCurrentManualAlignStep();
    if (pointsForThisStep.length < 1) {
      return;
    }

    const lastPoint = pointsForThisStep.pop();
    if (lastPoint) {
      this.canvas.remove(lastPoint);
      ObjectUtils.destroy(lastPoint);
      this.canvas.requestRenderAll();

      const serializesObjects = this.annotationSaveProcessor.serializeAllObjects(pointsForThisStep);
      this.sharedGraphicalTakeoffFacade.setCurrentRunAnnotationGroup(serializesObjects);
    }
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    this.canvas.requestRenderAll();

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
      groupType: MiscFabricGroupType.manualDrawingAlign,
      ordinal: 0,
      counted: true,
      decorationText: null,
      takeoffId: null,
      pointText: null,
    };
  }

  protected resetToolState() {
    super.resetToolState();
  }
}
