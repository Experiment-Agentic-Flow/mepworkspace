import { fabric } from 'fabric';
import Constants from '../../src/lib/config/constants';

export default class CanvasMocks {
  private static currentCanvas;
  private static eventOptions = {
    bubbles: true,
    cancelable: false,
    view: null,
    detail: 0,
    screenX: 0,
    screenY: 0,
    clientX: 0,
    clientY: 0,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    metaKey: false,
    button: 0,
    buttons: 1,
    relatedTarget: null,
  };

  /**
   * Triggers a mouse up event at the specified pointer
   */
  static fireMouseUp(canvas: fabric.Canvas, pointer, receivedOptions?) {
    if (!receivedOptions) {
      receivedOptions = CanvasMocks.eventOptions;
    }

    CanvasMocks.currentCanvas = canvas;

    const event = new MouseEvent('mouse:up', receivedOptions);
    pointer.button = 0; // button 0 is for a left click event
    Object.assign(event, { e: pointer });

    CanvasMocks.currentCanvas.getPointer = function () {
      return Object.assign({}, pointer);
    };
    CanvasMocks.currentCanvas.fire('mouse:up', event);
  }

  /**
   * Triggers a mouse up event at the specified pointer
   */
  static fireMouseDown(canvas, pointer, receivedOptions?) {
    if (!receivedOptions) {
      receivedOptions = CanvasMocks.eventOptions;
    }

    CanvasMocks.currentCanvas = canvas;

    let event = Object.assign({}, CanvasMocks.eventOptions, receivedOptions);

    event.e = pointer;
    event.e.button = 0; // button 0 is for a left click event

    CanvasMocks.currentCanvas.getPointer = function () {
      return Object.assign({}, pointer);
    };

    CanvasMocks.currentCanvas.fire('mouse:down', event);
  }

  /**
   * triggers a mouse move event on the current canvas
   */
  static fireMouseMove(canvas, pointer, receivedOptions?) {
    if (!receivedOptions) {
      receivedOptions = CanvasMocks.eventOptions;
    }

    CanvasMocks.currentCanvas = canvas;

    const event = new MouseEvent('mouse:move', receivedOptions);
    Object.assign(event, { e: pointer });

    if (receivedOptions.target) {
      Object.defineProperty(event, 'target', { value: receivedOptions.target, enumerable: true });
    }

    CanvasMocks.currentCanvas.getPointer = function () {
      return Object.assign({}, pointer);
    };
    CanvasMocks.currentCanvas.fire('mouse:move', event);
  }

  /**
   * Trigger custom event endRun on canvas
   */
  static fireEndRun(canvas, args?) {
    canvas.fire(Constants.EVENTS.endRun, args);
  }

  static fireKeyDownDelete(canvas: fabric.Canvas) {
    const event = {
      which: Constants.KEY_CODES.Delete,
    };

    canvas.fire('key:down', event);
  }
}
