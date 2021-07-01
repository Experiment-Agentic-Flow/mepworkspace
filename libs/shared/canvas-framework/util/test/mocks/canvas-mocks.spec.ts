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
    isClick: undefined,
  };

  /**
   * Draws multiple lines based on pointers.
   */
  static drawCanvasLines(canvas, pointers, skipValidation = false) {
    this.currentCanvas = canvas;

    if (!skipValidation && (!pointers || pointers.length <= 1)) {
      throw 'Pointers should be at least 3.';
    }

    if (pointers.length < 1) {
      return;
    }

    for (var i = 1; i < pointers.length; i++) {
      this.drawPartLine(this.currentCanvas, pointers[i - 1], pointers[i]);
    }

    this.fireMouseUp(this.currentCanvas, pointers[pointers.length - 1], this.eventOptions);
  }

  /**
   * Click and move for making lines.
   */
  static drawPartLine(canvas, pointerStart, pointerEnd) {
    this.fireMouseUp(canvas, pointerStart, this.eventOptions);
    this.eventOptions.isClick = false;

    this.fireMouseMove(canvas, pointerEnd, this.eventOptions);
    this.eventOptions.isClick = false;
  }

  static fireKeyDownEscape(canvas) {
    const event = {
      which: Constants.KEY_CODES.Escape,
    };

    canvas.fire('key:down', event);
  }

  static fireKeyDownEnter(canvas) {
    const event = {
      which: Constants.KEY_CODES.Enter,
    };

    canvas.fire('key:down', event);
  }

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

    if (!CanvasMocks.currentCanvas.getPointer) {
      CanvasMocks.currentCanvas.getPointer = jasmine
        .createSpy('CanvasMock.getPointer')
        .and.returnValue(() => Object.assign({}, pointer));
    } else {
      (CanvasMocks.currentCanvas.getPointer as jasmine.Spy).and.callFake(() => {
        return Object.assign({}, pointer);
      });
    }

    CanvasMocks.currentCanvas.fire('mouse:up', event);
  }

  /**
   * Triggers a mouse up event at the specified pointer
   */
  static fireMouseDown(canvas: fabric.Canvas, pointer, receivedOptions?) {
    if (!receivedOptions) {
      receivedOptions = CanvasMocks.eventOptions;
    }

    CanvasMocks.currentCanvas = canvas;

    let event = Object.assign({}, CanvasMocks.eventOptions, receivedOptions);

    event.e = pointer;
    event.e.button = 0; // button 0 is for a left click event

    if (!CanvasMocks.currentCanvas.getPointer) {
      CanvasMocks.currentCanvas.getPointer = jasmine
        .createSpy('CanvasMock.getPointer')
        .and.returnValue(() => Object.assign({}, pointer));
    } else {
      (CanvasMocks.currentCanvas.getPointer as jasmine.Spy).and.callFake(() => {
        return Object.assign({}, pointer);
      });
    }

    CanvasMocks.currentCanvas.fire('mouse:down', event);
  }

  /**
   * triggers a mouse move event on the current canvas
   */
  static fireMouseMove(canvas: fabric.Canvas, pointer, receivedOptions?) {
    if (!receivedOptions) {
      receivedOptions = CanvasMocks.eventOptions;
    }

    CanvasMocks.currentCanvas = canvas;

    const event = new MouseEvent('mouse:move', receivedOptions);
    Object.assign(event, { e: pointer });

    if (receivedOptions.target) {
      Object.defineProperty(event, 'target', { value: receivedOptions.target, enumerable: true });
    }

    if (!CanvasMocks.currentCanvas.getPointer) {
      CanvasMocks.currentCanvas.getPointer = jasmine
        .createSpy('CanvasMock.getPointer')
        .and.returnValue(() => Object.assign({}, pointer));
    } else {
      (CanvasMocks.currentCanvas.getPointer as jasmine.Spy).and.callFake(() => {
        return Object.assign({}, pointer);
      });
    }

    CanvasMocks.currentCanvas.fire('mouse:move', event);
  }

  /**
   * triggers a mouse over event on the current canvas
   */
  static fireMouseOver(canvas: fabric.Canvas, pointer, receivedOptions?) {
    if (!receivedOptions) {
      receivedOptions = CanvasMocks.eventOptions;
    }

    CanvasMocks.currentCanvas = canvas;

    const event = new MouseEvent('mouse:over', receivedOptions);
    Object.assign(event, { e: pointer });

    if (receivedOptions.target) {
      Object.defineProperty(event, 'target', { value: receivedOptions.target, enumerable: true });
    }

    if (!CanvasMocks.currentCanvas.getPointer) {
      CanvasMocks.currentCanvas.getPointer = jasmine
        .createSpy('CanvasMock.getPointer')
        .and.returnValue(() => Object.assign({}, pointer));
    } else {
      (CanvasMocks.currentCanvas.getPointer as jasmine.Spy).and.callFake(() => {
        return Object.assign({}, pointer);
      });
    }

    CanvasMocks.currentCanvas.fire('mouse:over', event);
  }

  /**
   * triggers a mouse out event on the current canvas
   */
  static fireMouseOut(canvas: fabric.Canvas) {
    CanvasMocks.currentCanvas = canvas;

    const event = new MouseEvent('mouse:out');

    CanvasMocks.currentCanvas.fire('mouse:out', event);
  }

  /**
   * Trigger custom event endRun on canvas
   */
  static fireEndRun(canvas, args?) {
    canvas.fire(Constants.EVENTS.endRun, args);
  }

  /**
   * Trigger custom event cancelRun on canvas
   */
  static fireCancelRun(canvas, isExternal) {
    canvas.fire(Constants.EVENTS.cancelRun, isExternal);
  }

  static fireObjectModified(canvas, object) {
    const event = {
      target: object,
    };

    canvas.fire('object:modified', event);
  }

  static fireObjectMoving(canvas, object) {
    const event = {
      target: object,
    };

    canvas.fire('object:moving', event);
  }

  static fireKeyUpDelete(canvas: fabric.Canvas, options = undefined) {
    const event = {
      which: Constants.KEY_CODES.Delete,
    };
    Object.assign(event, options);

    canvas.fire('key:up', event);
  }

  static fireSelectionCreated(canvas, object) {
    const event = {
      target: object,
      e: {
        offsetX: object.left,
        offsetY: object.top,
      },
    };

    canvas.fire('selection:created', event);
  }

  static fireSelectionCleared(canvas) {
    canvas.fire('selection:cleared', {});
  }
}
