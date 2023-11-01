import { Injectable } from '@angular/core';
import ActiveCanvas from '../+state/active-canvas';
import { ActiveKeys } from '../+state/active-keys';
import ActiveRun from '../+state/active-run';
import Constants, { CURSORS } from '../config/constants';
import Utilities from '../core/utilities';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { PolarUtils } from '../core/utilities.polar';
import { UncountUtils } from '../core/utilities.uncount';

@Injectable({
  providedIn: 'root',
})
export class KeyboardEventsProcessor {
  onKeyDown(e) {
    this.monitorHotkeys(e);

    ActiveCanvas.canvas.fire('key:down', e);
    ActiveCanvas.foregroundCanvas.fire('key:down', e);

    return true;
  }

  onKeyUp(e, fireActiveCanvasEvents = true) {
    this.turnOffKeyboardOverrides(e);

    if (fireActiveCanvasEvents) {
      ActiveCanvas.canvas.fire('key:up', e);
      ActiveCanvas.foregroundCanvas.fire('key:up', e);
    }

    e.preventDefault();
    return true;
  }

  turnOffKeyboardOverrides(e) {
    this.turnOffHotkeys(e);

    PolarUtils.override = false;
    DisconnectUtils.isDisconnectIsActive = false;
    UncountUtils.isUncountedIsActive = false;
  }

  private monitorHotkeys(e) {
    ActiveKeys.keys.pressedKeys[e.keyCode] = 1;
    ActiveKeys.keys.active = e.key;
    ActiveKeys.keys.activeCode = e.keyCode;
    ActiveKeys.keys.shift = e.shiftKey;
    ActiveKeys.keys.ctrl = e.ctrlKey;
    ActiveKeys.keys.alt = e.altKey;
    if (ActiveKeys.keys.activeCode === Constants.KEY_CODES.spacebar) {
      Utilities.resetCursorForActiveMode();
    }
  }

  private turnOffHotkeys(e) {
    ActiveKeys.keys.pressedKeys[e.keyCode] = 0;
    ActiveKeys.keys.active = '';
    ActiveKeys.keys.activeCode = -1;
    ActiveKeys.keys.shift = false;
    ActiveKeys.keys.ctrl = false;
    ActiveKeys.keys.alt = false;
    if (ActiveRun.inProgress) {
      Utilities.setCursors(CURSORS.activeTool, CURSORS.activeTool);
    }
  }
}
