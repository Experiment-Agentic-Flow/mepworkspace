export class DisconnectUtils {
  static override = false;
  static toggle = false;

  static isDisconnectActive() {
    return DisconnectUtils.override ? !DisconnectUtils.toggle : DisconnectUtils.toggle;
  }
}
