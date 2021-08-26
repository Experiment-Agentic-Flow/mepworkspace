import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Constants from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import Utilities from '../core/utilities';
import KeyboardEvents from './keyboard';

describe('KeyboardEvents', () => {
  let htmlElement: HTMLElement = <any>{};

  beforeAll(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();

    // we should add a method to unbind at events (becose subscribe more times when open the canvas page)
    spyOn(document, 'getElementById').and.callFake(() => ({ getElementsByClassName: () => <any>[htmlElement] } as any));
    KeyboardEvents.bindKeyboardEvents();
  });

  beforeEach(() => {
    spyOn(CallbackHandler, 'invoke');
    spyOn(Utilities, 'setCursors');

    spyOn(window, 'setTimeout');
  });

  describe('keydown event', () => {
    describe(`${Constants.CALLBACK.copyAnnotationsCallback}`, () => {
      it('should not invoke CallbackHandler if the Ctrl key is not pressed', () => {
        const keydownEvent = new KeyboardEvent('keydown', <any>{ keyCode: Constants.KEY_CODES.C });

        document.dispatchEvent(keydownEvent);
        expect(CallbackHandler.invoke).not.toHaveBeenCalled();
        expect(window.setTimeout).not.toHaveBeenCalled();
      });

      it('should not invoke CallbackHandler if the "C" key is not pressed', () => {
        const keydownEvent = new KeyboardEvent('keydown', <any>{
          ctrlKey: true,
          keyCode: Constants.KEY_CODES.spacebar,
        });

        document.dispatchEvent(keydownEvent);
        expect(CallbackHandler.invoke).not.toHaveBeenCalled();
        expect(window.setTimeout).not.toHaveBeenCalled();
      });

      it(`should invoke CallbackHandler with name = "${Constants.CALLBACK.copyAnnotationsCallback}" when "Ctrl+C" is pressed`, () => {
        const keydownEvent = new KeyboardEvent('keydown', <any>{ ctrlKey: true, keyCode: Constants.KEY_CODES.C });

        document.dispatchEvent(keydownEvent);

        expect(CallbackHandler.invoke).toHaveBeenCalledWith({
          name: Constants.CALLBACK.copyAnnotationsCallback,
          type: 'keyboard',
          data: {},
        });

        expect(window.setTimeout).toHaveBeenCalledTimes(1);
      });
    });

    describe(`${Constants.CALLBACK.pasteAnnotationsCallback}`, () => {
      it('should not invoke CallbackHandler if the Ctrl key is not pressed', () => {
        const keydownEvent = new KeyboardEvent('keydown', <any>{ keyCode: Constants.KEY_CODES.V });

        document.dispatchEvent(keydownEvent);
        expect(CallbackHandler.invoke).not.toHaveBeenCalled();
        expect(window.setTimeout).not.toHaveBeenCalled();
      });

      it('should not invoke CallbackHandler if the "V" key is not pressed', () => {
        const keydownEvent = new KeyboardEvent('keydown', <any>{
          ctrlKey: true,
          keyCode: Constants.KEY_CODES.spacebar,
        });

        document.dispatchEvent(keydownEvent);
        expect(CallbackHandler.invoke).not.toHaveBeenCalled();
        expect(window.setTimeout).not.toHaveBeenCalled();
      });

      it(`should invoke CallbackHandler with name = "${Constants.CALLBACK.pasteAnnotationsCallback}" when "Ctrl+V" is pressed`, () => {
        const keydownEvent = new KeyboardEvent('keydown', <any>{ ctrlKey: true, keyCode: Constants.KEY_CODES.V });

        document.dispatchEvent(keydownEvent);

        expect(CallbackHandler.invoke).toHaveBeenCalledWith({
          name: Constants.CALLBACK.pasteAnnotationsCallback,
          type: 'keyboard',
          data: {},
        });

        expect(window.setTimeout).toHaveBeenCalledTimes(1);
      });
    });

    describe('dispatch fire events to foreground canvas', () => {
      it('should dispatch fire event on key:down', () => {
        const keydownEventArgs = {
          keyCode: Constants.KEY_CODES.Enter,
          target: htmlElement,
        };

        const mouseDownEvent = jQuery.Event('mousedown');
        const keydownEvent = new KeyboardEvent('keydown', <any>keydownEventArgs);

        Object.defineProperty(mouseDownEvent, 'target', { value: htmlElement, enumerable: true });
        Object.defineProperty(keydownEvent, 'target', { value: htmlElement, enumerable: true });

        $(document).trigger(mouseDownEvent);
        document.dispatchEvent(keydownEvent);

        expect(ActiveCanvas.foregroundCanvas.fire).toHaveBeenCalledWith(
          'key:down',
          jasmine.objectContaining(keydownEventArgs)
        );
      });

      it('should dispatch fire event on key:up', () => {
        const keydownEventArgs = {
          keyCode: Constants.KEY_CODES.Enter,
          target: htmlElement,
        };

        const mouseDownEvent = jQuery.Event('mousedown');
        const keydownEvent = new KeyboardEvent('keyup', <any>keydownEventArgs);

        Object.defineProperty(mouseDownEvent, 'target', { value: htmlElement, enumerable: true });
        Object.defineProperty(keydownEvent, 'target', { value: htmlElement, enumerable: true });

        $(document).trigger(mouseDownEvent);
        document.dispatchEvent(keydownEvent);

        expect(ActiveCanvas.foregroundCanvas.fire).toHaveBeenCalledWith(
          'key:up',
          jasmine.objectContaining(keydownEventArgs)
        );
      });
    });
  });
});
