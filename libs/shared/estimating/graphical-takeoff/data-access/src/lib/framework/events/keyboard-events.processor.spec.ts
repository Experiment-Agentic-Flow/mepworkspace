import { TestBed } from '@angular/core/testing';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import CallbackInvoker from '../core/callback-invoker';
import Utilities from '../core/utilities';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { PolarUtils } from '../core/utilities.polar';
import { UncountUtils } from '../core/utilities.uncount';
import { KeyboardEventsProcessor } from './keyboard-events.processor';

describe('KeyboardEventsProcessor', () => {
  let subject: KeyboardEventsProcessor;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();

    CallbackInvoker.invoke = () => {};

    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeNotify');
    spyOn(Utilities, 'setCursors');
    spyOn(window, 'setTimeout');

    subject = TestBed.configureTestingModule({
      providers: [],
    }).inject(KeyboardEventsProcessor);
  });

  describe('onKeyDown', () => {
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

    it('should toggle keyboard overrides off', () => {
      PolarUtils.override = true;
      DisconnectUtils.isDisconnectIsActive = true;
      UncountUtils.isUncountedIsActive = true;

      const e = new KeyboardEvent('test');
      subject.onKeyUp(e);

      expect(PolarUtils.override).toBe(false);
      expect(DisconnectUtils.isDisconnectIsActive).toBe(false);
      expect(UncountUtils.isUncountedIsActive).toBe(false);
    });

    it('should not fire active canvas events if fireActiveCanvasEvents is false', () => {
      PolarUtils.override = true;
      DisconnectUtils.isDisconnectIsActive = true;
      UncountUtils.isUncountedIsActive = true;

      const e = new KeyboardEvent('test');
      subject.onKeyUp(e, false);

      expect(PolarUtils.override).toBe(false);
      expect(DisconnectUtils.isDisconnectIsActive).toBe(false);
      expect(UncountUtils.isUncountedIsActive).toBe(false);

      expect(ActiveCanvas.canvas.fire).not.toHaveBeenCalledWith('key:up', e);
      expect(ActiveCanvas.foregroundCanvas.fire).not.toHaveBeenCalledWith('key:up', e);
    });
  });

  describe('turnOffKeyboardOverrides', () => {
    it('should turn off keyboard overrides off', () => {
      PolarUtils.override = true;
      DisconnectUtils.isDisconnectIsActive = true;
      UncountUtils.isUncountedIsActive = true;

      const e = new KeyboardEvent('test');
      subject.turnOffKeyboardOverrides(e);

      expect(PolarUtils.override).toBe(false);
      expect(DisconnectUtils.isDisconnectIsActive).toBe(false);
      expect(UncountUtils.isUncountedIsActive).toBe(false);
    });
  });
});
