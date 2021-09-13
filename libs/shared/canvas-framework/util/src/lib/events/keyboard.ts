import ActiveCanvas from '../+state/active-canvas';
import { ActiveKeys } from '../+state/active-keys';
import ActiveRun from '../+state/active-run';
import Constants from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import Utilities from '../core/utilities';

export default class KeyboardEvents {
  static bindKeyboardEvents() {
    let lastDownTarget: any;
    const annotationCanvas = document
      .getElementById('annotation-canvas-container')
      .getElementsByClassName('upper-canvas')[0] as HTMLElement;
    const foregroundCanvas = document
      .getElementById('foreground-canvas-container')
      .getElementsByClassName('upper-canvas')[0] as HTMLElement;

    let pasteInProgres: boolean = false;
    let copyInProgres: boolean = false;

    function checkTargetOnCanvas(target) {
      return target === annotationCanvas || target === foregroundCanvas;
    }

    $(document).mousedown(function (e: any) {
      if (lastDownTarget) {
        if (e.target.id !== 'addToRunMenuItem') {
          lastDownTarget = e.target;
        }
      } else {
        lastDownTarget = e.target;
      }
    });

    $(document).keydown(function (e: any) {
      if (e.ctrlKey) {
        if (e.keyCode === Constants.KEY_CODES.C) {
          if (!copyInProgres) {
            copyInProgres = true;

            CallbackHandler.invoke({
              name: Constants.CALLBACK.copyAnnotationsCallback,
              type: 'keyboard',
              data: {},
            });

            window.setTimeout(() => {
              copyInProgres = false;
            }, 500);
          }
        }

        if (e.keyCode === Constants.KEY_CODES.V) {
          if (!pasteInProgres) {
            pasteInProgres = true;

            CallbackHandler.invoke({
              name: Constants.CALLBACK.pasteAnnotationsCallback,
              type: 'keyboard',
              data: {},
            });

            window.setTimeout(() => {
              pasteInProgres = false;
            }, 500);
          }
        }
      }

      if (checkTargetOnCanvas(lastDownTarget) && $(':focus').length === 0) {
        // monitor hot keys
        ActiveKeys.keys.pressedKeys[e.keyCode] = 1;
        ActiveKeys.keys.active = e.key;
        ActiveKeys.keys.activeCode = e.keyCode;
        ActiveKeys.keys.shift = e.shiftKey;
        ActiveKeys.keys.ctrl = e.ctrlKey;
        ActiveKeys.keys.alt = e.altKey;
        if (ActiveKeys.keys.activeCode === Constants.KEY_CODES.spacebar) {
          Utilities.setCursors(Constants.CURSORS.default, Constants.CURSORS.hover);
        }

        ActiveCanvas.canvas.fire('key:down', e);
        ActiveCanvas.foregroundCanvas.fire('key:down', e);

        return true;
      }
    });

    $(document).keyup(function (e) {
      if (checkTargetOnCanvas(lastDownTarget) && $(':focus').length === 0) {
        // turn off hotkeys.
        ActiveKeys.keys.pressedKeys[e.keyCode] = 0;
        ActiveKeys.keys.active = '';
        ActiveKeys.keys.activeCode = -1;
        ActiveKeys.keys.shift = false;
        ActiveKeys.keys.ctrl = false;
        ActiveKeys.keys.alt = false;
        ActiveCanvas.canvas.fire('key:up', e);
        ActiveCanvas.foregroundCanvas.fire('key:up', e);
        if (ActiveRun.inProgress) {
          Utilities.setCursors(Constants.CURSORS.activeTool, Constants.CURSORS.activeTool);
        }
        e.preventDefault();
        // Prevent bubbling
        // Keyboard events should use our key:up method
        // Helps stop page scrolling when using cursor keys

        // I re-enabled bubbling to fix the pass through to the UI hotkey handler in angular, did not see an issue with cursor keys
        return true;
      }
    });
  }
}
