import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { IEvent } from 'fabric/fabric-impl';
import ActiveCanvas from '../+state/active-canvas';
import Config from '../config/config';
import Calculate from '../core/calculate';
import CallbackInvoker from '../core/callback-invoker';
import { CanvasBackgroundManager } from '../core/canvas-background.manager';
import Connection, { ObjectConnection } from '../core/connection';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { PolarUtils } from '../core/utilities.polar';
import { AnnotationTool } from './tool.annotation';

/** Scale calibration Tool
 *  captures the distance in pixels between 2 points and calculates the ratio for use by the scale setting feature
 *
 *  canvas.manager.js init calls bindToolCalibrateScale
 *  set ActiveCanvas.calibratingScale = true to activate
 *
 * Callbacks:
 *          CALLBACK.calibrationCompleteCallBack
 *          CALLBACK.presentCalibratedScaleCallBack
 */
export default class CalibrateScaleTool extends AnnotationTool {
  private line;
  private circle;
  private circle2;
  private runStarted = false;

  constructor(private connection: Connection, private objectFactory: ObjectFactory, utilities: Utilities) {
    super(utilities);
  }

  isActive() {
    return super.isActive() && ActiveCanvas.calibratingScale;
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationsConstants.GROUP_TYPE.calibrationLine,
      ordinal: 0,
    };
  }

  onMouseUp(ev: IEvent<MouseEvent>): void {
    if (ev.e.button === 0) {
      const pointer = this.canvas.getPointer(ev.e);

      if (this.line === null || this.line === undefined) {
        this.runStarted = true;

        this.line = ObjectFactory.buildLine(this.options, [pointer.x, pointer.y, pointer.x, pointer.y]);

        const connection: ObjectConnection[] = [{ attach: 'start', line: this.line }];
        this.circle = this.objectFactory.buildCircle(this.options, this.line.x1, this.line.y1);
        this.connection.connect(this.circle, connection, true);
        this.canvas.add(this.circle);
        this.canvas.add(this.line);
      } else if (this.runStarted) {
        this.line.set('scaleX', 1).set('scaleY', 1);

        const connections2: ObjectConnection[] = [{ attach: 'end', line: this.line }];

        this.circle2 = this.objectFactory.buildCircle(this.options, this.line.x2, this.line.y2);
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
    ActiveCanvas.calibratingScale = false;

    super.resetToolState();
  }

  cleanupCalibration(): void {
    this.resetToolState();
    this.canvas.requestRenderAll();
    CallbackInvoker.invokeNotify(CANVAS_CALLBACK_NAME.calibrationCompleteCallBack);
  }

  onObjectModified(): void {
    const rawLength = Calculate.getLineLength(this.line.x1, this.line.y1, this.line.x2, this.line.y2);
    this.line.rawLength = rawLength;
    this.calculate();
  }

  private calculate() {
    const uom = ActiveCanvas.knownLength?.uom;
    if (!uom || !(ActiveCanvas.knownLength.value > 0) || !(this.line?.rawLength > 0)) {
      CallbackInvoker.invokePresentCalibratedScaleCallBack(null);
      return;
    }

    const linePixelsX = this.line.x1 - this.line.x2;
    const linePixelsY = this.line.y1 - this.line.y2;

    let lineLength = linePixelsX * linePixelsX + linePixelsY * linePixelsY;
    lineLength = Math.sqrt(lineLength);

    lineLength = lineLength / CanvasBackgroundManager.getDpi();

    if (ActiveCanvas.knownLength.uom.isMetric) {
      lineLength = lineLength * Config.CMMULTIPLIER; //comverts to dpcm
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

    CallbackInvoker.invokePresentCalibratedScaleCallBack(calculatedScale);
  }
}
