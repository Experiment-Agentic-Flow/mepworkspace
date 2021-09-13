import ActiveCanvas from '../+state/active-canvas';
import { ActiveKeys } from '../+state/active-keys';
import Config from '../config/config';
import Calculate from './calculate';

export class PolarUtils {
  static isPolarActive() {
    const override = ActiveKeys.keys.active === Config.keybindings.polar;
    return (ActiveCanvas.polarMode && !override) || (!ActiveCanvas.polarMode && override);
  }

  /**
   * Returns pointer coordinates adjusted if polar mode is active.
   */
  static getPointerOrPolarCoords(
    mouseEvent: Event,
    startX: number,
    startY: number,
    canvas = ActiveCanvas.foregroundCanvas
  ) {
    const pointer = canvas.getPointer(mouseEvent);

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
