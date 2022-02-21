import ActiveCanvas from "../+state/active-canvas";

export class UncountUtils {
  static isUncountActive() {
    return ActiveCanvas.isUncountedIsActive;
  }
}