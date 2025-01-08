import { Injectable } from '@angular/core';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CMMULTIPLIER,
  FabricScaleCalibrationCircle,
  FabricScaleCalibrationLine,
  MiscFabricGroupType,
  ObjectConnection,
  scaleCalibrationToolName,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { IEvent } from 'fabric/fabric-impl';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Calculate from '../core/calculate';
import Connection from '../core/connection';
import { ObjectFactory } from '../core/object-factory';
import { PolarUtils } from '../core/utilities.polar';
import { CanvasToolHandler } from './tool.handler';

/**
 * Captures the distance in pixels between 2 points and calculates the ratio for use by the scale setting feature.
 */
@Injectable({
  providedIn: 'root',
})
export class ScaleCalibrationToolHandler extends CanvasToolHandler {
  private line: FabricScaleCalibrationLine;
  private circle: FabricScaleCalibrationCircle;
  private circle2: FabricScaleCalibrationCircle;
  private runStarted = false;

  constructor(
    private connection: Connection,
    private objectFactory: ObjectFactory,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    super(sharedGraphicalTakeoffFacade);
  }

  isActive() {
    return super.isActive() && this.sharedGraphicalTakeoffFacade.canvasTool()?.name === scaleCalibrationToolName;
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: MiscFabricGroupType.scaleCalibration,
      ordinal: 0,
    };
  }

  onMouseUp(ev: IEvent<MouseEvent>): void {
    if (ev.e.button === 0) {
      const pointer = this.canvas.getPointer(ev.e);

      if (this.line === null || this.line === undefined) {
        this.runStarted = true;

        this.line = this.objectFactory.buildLine(this.options, [
          pointer.x,
          pointer.y,
          pointer.x,
          pointer.y,
        ]) as FabricScaleCalibrationLine;

        const connection: ObjectConnection[] = [{ attach: 'start', line: this.line }];
        this.circle = this.objectFactory.buildCircle(
          this.options,
          this.line.x1,
          this.line.y1
        ) as FabricScaleCalibrationCircle;
        this.connection.connect(this.circle, connection, true);
        this.canvas.add(this.circle);
        this.canvas.add(this.line);
      } else if (this.runStarted) {
        this.line.set({
          scaleX: 1,
          scaleY: 1,
        });

        const connections2: ObjectConnection[] = [{ attach: 'end', line: this.line }];

        this.circle2 = this.objectFactory.buildCircle(
          this.options,
          this.line.x2,
          this.line.y2
        ) as FabricScaleCalibrationCircle;
        this.connection.connect(this.circle2, connections2, true);
        this.runStarted = false;
        this.canvas.add(this.circle2);
        this.canvas.requestRenderAll();
        this.calculate();
      }
    }
  }

  onMouseMove(ev: IEvent): void {
    if (this.runStarted) {
      const pCoords = PolarUtils.getPointerOrPolarCoords(ev.e, this.line.x1, this.line.y1, this.canvas);

      this.line.set({ x2: pCoords.x, y2: pCoords.y });

      const rawLength = Calculate.getLineLength(this.line.x1, this.line.y1, pCoords.x, pCoords.y);
      this.line.rawLength = rawLength;
      this.line.setCoords();
      this.canvas.requestRenderAll();
    }
  }

  calculateCalibration(): void {
    this.calculate();
  }

  protected resetToolState(): void {
    this.canvas.remove(this.circle);
    this.canvas.remove(this.circle2);
    this.canvas.remove(this.line);
    this.line = null;
    this.circle = null;
    this.circle2 = null;
    this.runStarted = false;

    super.resetToolState();
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    const data = {
      isExternal: args.isExternal,
      groupId: undefined,
    };

    this.resetToolState();

    return data;
  }

  onObjectModified(): void {
    const rawLength = Calculate.getLineLength(this.line.x1, this.line.y1, this.line.x2, this.line.y2);
    this.line.rawLength = rawLength;
    this.calculate();
  }

  private calculate() {
    const uom = ActiveCanvas.knownLength?.uom;
    if (!uom || !(ActiveCanvas.knownLength.value > 0) || !(this.line?.rawLength > 0)) {
      this.sharedGraphicalTakeoffFacade.setPendingCalibrationScale(undefined);
      return;
    }

    const linePixelsX = this.line.x1 - this.line.x2;
    const linePixelsY = this.line.y1 - this.line.y2;

    let lineLength = linePixelsX * linePixelsX + linePixelsY * linePixelsY;
    lineLength = Math.sqrt(lineLength);

    lineLength = lineLength / this.sharedGraphicalTakeoffFacade.dpi();

    if (ActiveCanvas.knownLength.uom.isMetric) {
      lineLength = lineLength * CMMULTIPLIER;
    }

    const simplifiedScaleLength = ActiveCanvas.knownLength.value / lineLength;

    const calculatedScale = {
      screenLength: 1,
      screenUoM: ActiveCanvas.knownLength.uom,
      drawingLength: +simplifiedScaleLength.toFixed(2),
      drawingUoM: ActiveCanvas.knownLength.uom,
      scaleType: ScaleType.Calibrated,
    };

    this.canvas.requestRenderAll();

    this.sharedGraphicalTakeoffFacade.setPendingCalibrationScale(calculatedScale);
  }
}
