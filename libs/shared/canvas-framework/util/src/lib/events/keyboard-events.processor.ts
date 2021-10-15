import { Injectable } from '@angular/core';
import ActiveCanvas from '../+state/active-canvas';
import { ActiveKeys } from '../+state/active-keys';
import ActiveRun from '../+state/active-run';
import Constants from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import Utilities from '../core/utilities';

@Injectable({
  providedIn: 'root',
})
export class KeyboardEventsProcessor {
  private pasteInProgress = false;
  private copyInProgress = false;

  onKeyDown(e) {
    if (e.ctrlKey) {
      if (e.keyCode === Constants.KEY_CODES.C) {
        this.copyAnnotations();
      } else if (e.keyCode === Constants.KEY_CODES.V) {
        this.pasteAnnotations();
      }
    }

    this.monitorHotkeys(e);

    ActiveCanvas.canvas.fire('key:down', e);
    ActiveCanvas.foregroundCanvas.fire('key:down', e);

    return true;
  }

  private copyAnnotations() {
    if (this.copyInProgress) {
      return;
    }

    this.copyInProgress = true;

    CallbackHandler.invoke({
      name: Constants.CALLBACK.copyAnnotationsCallback,
      type: 'keyboard',
      data: {},
    });

    window.setTimeout(() => {
      this.copyInProgress = false;
    }, 500);
  }

  private pasteAnnotations() {
    if (this.pasteInProgress) {
      return;
    }

    this.pasteInProgress = true;

    CallbackHandler.invoke({
      name: Constants.CALLBACK.pasteAnnotationsCallback,
      type: 'keyboard',
      data: {},
    });

    window.setTimeout(() => {
      this.pasteInProgress = false;
    }, 500);
  }

  private monitorHotkeys(e) {
    ActiveKeys.keys.pressedKeys[e.keyCode] = 1;
    ActiveKeys.keys.active = e.key;
    ActiveKeys.keys.activeCode = e.keyCode;
    ActiveKeys.keys.shift = e.shiftKey;
    ActiveKeys.keys.ctrl = e.ctrlKey;
    ActiveKeys.keys.alt = e.altKey;
    if (ActiveKeys.keys.activeCode === Constants.KEY_CODES.spacebar) {
      Utilities.setCursors(Constants.CURSORS.default, Constants.CURSORS.hover);
    }
  }

  onKeyUp(e) {
    if (e.keyCode === Constants.KEY_CODES.spacebar) {
      CallbackHandler.invokeNotify(Constants.CALLBACK.toggleAdderMode);
    }
    
    this.turnOffHotkeys(e);

    ActiveCanvas.canvas.fire('key:up', e);
    ActiveCanvas.foregroundCanvas.fire('key:up', e);

    e.preventDefault();
    return true;
  }

  private turnOffHotkeys(e) {
    ActiveKeys.keys.pressedKeys[e.keyCode] = 0;
    ActiveKeys.keys.active = '';
    ActiveKeys.keys.activeCode = -1;
    ActiveKeys.keys.shift = false;
    ActiveKeys.keys.ctrl = false;
    ActiveKeys.keys.alt = false;
    if (ActiveRun.inProgress) {
      Utilities.setCursors(Constants.CURSORS.activeTool, Constants.CURSORS.activeTool);
    }
  }
}
