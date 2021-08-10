import { ActiveKeys } from "../+state/active-keys";
import Config from "../config/config";

export class UncountUtils {
  static isUncountActive() {
    return ActiveKeys.keys.active === Config.keybindings.uncount ;
  }
}