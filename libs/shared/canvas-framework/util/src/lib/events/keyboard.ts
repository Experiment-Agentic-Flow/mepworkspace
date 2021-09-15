import ActiveCanvas from '../+state/active-canvas';
import { ActiveKeys } from '../+state/active-keys';
import ActiveRun from '../+state/active-run';
import Constants from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import Utilities from '../core/utilities';

export default class KeyboardEvents {
  /** If true keyboard events should be fired forward to the canvas. */
  private static listeningToKeyboardEvents = false;

  static toggleListeningToKeyboardEvents(value: boolean) {
    this.listeningToKeyboardEvents = value;
  }

  static bindKeyboardEvents() {
    let pasteInProgres: boolean = false;
    let copyInProgres: boolean = false;

    function isCanvasElement(element: HTMLElement) {
      return (
        element === ActiveCanvas.canvas.getSelectionElement() ||
        element === ActiveCanvas.foregroundCanvas.getSelectionElement()
      );
    }

    $(document).mousedown((e) => {
      const targetIsCanvas = isCanvasElement(e.target as any);
      this.toggleListeningToKeyboardEvents(targetIsCanvas);
    });

    $(document).keydown((e) => {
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

      if (this.listeningToKeyboardEvents && $(':focus').length === 0) {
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

    $(document).keyup((e) => {
      if (this.listeningToKeyboardEvents && $(':focus').length === 0) {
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

        return true;
      }
    });
  }
}
