import { TestBed } from '@angular/core/testing';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Constants from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import Utilities from '../core/utilities';
import { KeyboardEventsProcessor } from './keyboard-events.processor';

describe('KeyboardEventsProcessor', () => {
  let subject: KeyboardEventsProcessor;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();

    CallbackHandler.invoke = () => {};
    
    spyOn(CallbackHandler, 'invoke');
    spyOn(CallbackHandler, 'invokeNotify');
    spyOn(Utilities, 'setCursors');
    spyOn(window, 'setTimeout');

    subject = TestBed.configureTestingModule({
      providers: [],
    }).inject(KeyboardEventsProcessor);
  });

  describe('onKeyDown', () => {
    describe(`copyAnnotations`, () => {
      it('should not invoke CallbackHandler if the Ctrl key is not pressed', () => {
        const e = new KeyboardEvent('keydown', <any>{ keyCode: Constants.KEY_CODES.C });

        subject.onKeyDown(e);

        expect(CallbackHandler.invoke).not.toHaveBeenCalled();
        expect(window.setTimeout).not.toHaveBeenCalled();
      });

      it('should not invoke CallbackHandler if the "C" key is not pressed', () => {
        const e = new KeyboardEvent('keydown', <any>{
          ctrlKey: true,
          keyCode: Constants.KEY_CODES.spacebar,
        });

        subject.onKeyDown(e);

        expect(CallbackHandler.invoke).not.toHaveBeenCalled();
        expect(window.setTimeout).not.toHaveBeenCalled();
      });

      it(`should invoke CallbackHandler with name = "${Constants.CALLBACK.copyAnnotationsCallback}" when "Ctrl+C" is pressed`, () => {
        const e = new KeyboardEvent('keydown', <any>{ ctrlKey: true, keyCode: Constants.KEY_CODES.C });

        subject.onKeyDown(e);

        expect(CallbackHandler.invoke).toHaveBeenCalledWith({
          name: Constants.CALLBACK.copyAnnotationsCallback,
          type: 'keyboard',
          data: {},
        });
        expect(window.setTimeout).toHaveBeenCalledTimes(1);
      });
    });

    describe(`pasteAnnotations`, () => {
      it('should not invoke CallbackHandler if the Ctrl key is not pressed', () => {
        const e = new KeyboardEvent('keydown', <any>{ keyCode: Constants.KEY_CODES.V });

        subject.onKeyDown(e);

        expect(CallbackHandler.invoke).not.toHaveBeenCalled();
        expect(window.setTimeout).not.toHaveBeenCalled();
      });

      it('should not invoke CallbackHandler if the "V" key is not pressed', () => {
        const e = new KeyboardEvent('keydown', <any>{
          ctrlKey: true,
          keyCode: Constants.KEY_CODES.spacebar,
        });

        subject.onKeyDown(e);

        expect(CallbackHandler.invoke).not.toHaveBeenCalled();
        expect(window.setTimeout).not.toHaveBeenCalled();
      });

      it(`should invoke CallbackHandler with name = "${Constants.CALLBACK.pasteAnnotationsCallback}" when "Ctrl+V" is pressed`, () => {
        const e = new KeyboardEvent('keydown', <any>{ ctrlKey: true, keyCode: Constants.KEY_CODES.V });

        subject.onKeyDown(e);

        expect(CallbackHandler.invoke).toHaveBeenCalledWith({
          name: Constants.CALLBACK.pasteAnnotationsCallback,
          type: 'keyboard',
          data: {},
        });
        expect(window.setTimeout).toHaveBeenCalledTimes(1);
      });
    });

    it('should fire key down on canvas', () => {
      const e = new KeyboardEvent('test');
      subject.onKeyDown(e);
      expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith('key:down', e);
    });

    it('should fire key down on foreground canvas', () => {
      const e = new KeyboardEvent('test');
      subject.onKeyDown(e);
      expect(ActiveCanvas.foregroundCanvas.fire).toHaveBeenCalledWith('key:down', e);
    });
  });

  describe('onKeyUp', () => {
    it('should fire key up on canvas', () => {
      const e = new KeyboardEvent('test');
      subject.onKeyUp(e);
      expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith('key:up', e);
    });

    it('should fire key up on foreground canvas', () => {
      const e = new KeyboardEvent('test');
      subject.onKeyUp(e);
      expect(ActiveCanvas.foregroundCanvas.fire).toHaveBeenCalledWith('key:up', e);
    });
   
    it(`should invokeNotify CallbackHandler with name = "${Constants.CALLBACK.toggleAdderMode}" when "space" is pressed`, () => {
      subject.onKeyUp({
        keyCode: 32,
        preventDefault(){}
      });

      expect(CallbackHandler.invokeNotify).toHaveBeenCalledWith(Constants.CALLBACK.toggleAdderMode);
    });

    it(`should not invokeNotify CallbackHandler with name = "${Constants.CALLBACK.toggleAdderMode}" when "space" is not pressed`, () => {
      subject.onKeyUp({
        keyCode: 80,
        preventDefault(){}
      });

      expect(CallbackHandler.invokeNotify).not.toHaveBeenCalled();
    });
  });
});
