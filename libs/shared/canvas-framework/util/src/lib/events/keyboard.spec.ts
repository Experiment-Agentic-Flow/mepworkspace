import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Constants from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import Utilities from '../core/utilities';
import KeyboardEvents from './keyboard';

describe('KeyboardEvents', () => {
  let element: HTMLElement = <any>{};

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    KeyboardEvents.bindKeyboardEvents();

    spyOn(document, 'getElementsByClassName').and.callFake(() => <any>[element]);

    spyOn(CallbackHandler, 'invoke');
    spyOn(Utilities, 'setCursors');
  });

  describe('keydown event', () => {
    describe(`${Constants.CALLBACK.copyAnnotationsCallback}`, () => {
      it('should not invoke CallbackHandler if the Ctrl key is not pressed', () => {
        const keydownEvent = new KeyboardEvent('keydown', <any>{ keyCode: Constants.KEY_CODES.C });

        document.dispatchEvent(keydownEvent);
        expect(CallbackHandler.invoke).not.toHaveBeenCalled();
      });

      it('should not invoke CallbackHandler if the "C" key is not pressed', () => {
        const keydownEvent = new KeyboardEvent('keydown', <any>{
          ctrlKey: true,
          keyCode: Constants.KEY_CODES.spacebar,
        });

        document.dispatchEvent(keydownEvent);
        expect(CallbackHandler.invoke).not.toHaveBeenCalled();
      });

      it(`should invoke CallbackHandler with name = "${Constants.CALLBACK.copyAnnotationsCallback}" when "Ctrl+C" is pressed`, () => {
        const keydownEvent = new KeyboardEvent('keydown', <any>{ ctrlKey: true, keyCode: Constants.KEY_CODES.C });

        document.dispatchEvent(keydownEvent);

        expect(CallbackHandler.invoke).toHaveBeenCalledWith({
          name: Constants.CALLBACK.copyAnnotationsCallback,
          type: 'keyboard',
          data: {},
        });
      });
    });

    describe(`${Constants.CALLBACK.pasteAnnotationsCallback}`, () => {
      it('should not invoke CallbackHandler if the Ctrl key is not pressed', () => {
        const keydownEvent = new KeyboardEvent('keydown', <any>{ keyCode: Constants.KEY_CODES.V });

        document.dispatchEvent(keydownEvent);
        expect(CallbackHandler.invoke).not.toHaveBeenCalled();
      });

      it('should not invoke CallbackHandler if the "V" key is not pressed', () => {
        const keydownEvent = new KeyboardEvent('keydown', <any>{
          ctrlKey: true,
          keyCode: Constants.KEY_CODES.spacebar,
        });

        document.dispatchEvent(keydownEvent);
        expect(CallbackHandler.invoke).not.toHaveBeenCalled();
      });

      it(`should invoke CallbackHandler with name = "${Constants.CALLBACK.pasteAnnotationsCallback}" when "Ctrl+V" is pressed`, () => {
        const keydownEvent = new KeyboardEvent('keydown', <any>{ ctrlKey: true, keyCode: Constants.KEY_CODES.V });

        document.dispatchEvent(keydownEvent);

        expect(CallbackHandler.invoke).toHaveBeenCalledWith({
          name: Constants.CALLBACK.pasteAnnotationsCallback,
          type: 'keyboard',
          data: {},
        });
      });
    });
  });
});
