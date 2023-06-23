import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import Calculate from './calculate';

export class PolarUtils {
  static polarMode = false;
  static override = false;

  static polarCountEnabled = true;

  static isPolarActive() {
    const active = PolarUtils.polarMode;
    return this.override ? !active : active;
  }

  /**
   * Returns pointer coordinates adjusted if polar mode is active.
   */
  static getPointerOrPolarCoords(
    mouseEvent: Event,
    startX: number,
    startY: number,
    canvas: fabric.Canvas = ActiveCanvas.foregroundCanvas
  ) {
    const pointer = canvas.getPointer(mouseEvent);

    return this.getPolarCoords(pointer, startX, startY);
  }

  static getPolarCoords(pointer: { x: number; y: number }, startX: number, startY: number) {
    let x: number;
    let y: number;

    if (this.isPolarActive()) {
      const points = Calculate.calculatePolarAngle(startX, startY, pointer.x, pointer.y);
      x = points.x2;
      y = points.y2;
    } else {
      x = pointer.x;
      y = pointer.y;
    }

    return { x, y };
  }
}
