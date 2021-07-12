import { ActiveKeys } from "../+state/active-keys";
import Config from "../config/config";

export class UnCountUtils {
  static isUnCountActive() {
    return ActiveKeys.keys.active === Config.keybindings['uncount'] ;
  }
}