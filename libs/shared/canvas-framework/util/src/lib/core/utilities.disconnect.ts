import ActiveCanvas from "../+state/active-canvas";

export class DisconnectUtils {
  static isDisconnectActive() {
    return ActiveCanvas.isDisconnectIsActive;
  }
}
