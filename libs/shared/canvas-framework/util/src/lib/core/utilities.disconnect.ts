import { ActiveKeys } from "../+state/active-keys";
import Config from "../config/config";

export class DisconnectUtils {
  static isDisconnectActive() {
    return ActiveKeys.keys.active === Config.keybindings['disconnect'];
  }
}
