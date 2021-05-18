import { Canvas } from 'fabric/fabric-impl';
import ActiveCanvas from '../+state/active-canvas';
import { ActiveKeys } from '../+state/active-keys';
import Config from '../config/config';
import Calculate from './calculate';
import { PolarUtilties } from './utilities.polar';

describe('PolarUtilties', () => {
  beforeEach(() => {
    ActiveCanvas.canvas = {
      getPointer: jasmine.createSpy('ActiveCanvas.canvas.getPointer') as any,
    } as Canvas;

    spyOn(Calculate, 'calculatePolarAngle');
  });

  describe('isPolarActive()', function () {
    [
      { toggle: true, override: true, expected: false },
      { toggle: true, override: false, expected: true },
      { toggle: false, override: true, expected: true },
      { toggle: false, override: false, expected: false },
    ].forEach((testCase) =>
      it(`should return true if toggle is ${testCase.toggle} and override is ${testCase.override}`, function () {
        Config.keybindings.polar = 'Control';
        ActiveCanvas.polarMode = testCase.toggle;
        ActiveKeys.keys.active = testCase.override ? 'Control' : '';

        expect(PolarUtilties.isPolarActive()).toBe(testCase.expected);
      })
    );
  });

  describe('getPointerOrPolarCoords()', () => {
    it('if polar is active, should return calculated polar coords', () => {
      spyOn(PolarUtilties, 'isPolarActive').and.returnValue(true);
      (Calculate.calculatePolarAngle as jasmine.Spy).and.returnValue({ x2: 12, y2: 34 });
      (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.returnValue({ x: 56, y: 78 });
      const mouseEvent = new MouseEvent('test:mouse:up');

      const result = PolarUtilties.getPointerOrPolarCoords(mouseEvent, 321, 654);

      expect(result).toEqual({ x: 12, y: 34 });
      expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(mouseEvent);
      expect(Calculate.calculatePolarAngle).toHaveBeenCalledWith(321, 654, 56, 78);
    });

    it('if polar is NOT active, should return pointer coords', () => {
      spyOn(PolarUtilties, 'isPolarActive').and.returnValue(false);
      (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.returnValue({ x: 56, y: 78 });
      const mouseEvent = new MouseEvent('test:mouse:up');

      const result = PolarUtilties.getPointerOrPolarCoords(mouseEvent, 321, 654);

      expect(result).toEqual({ x: 56, y: 78 });
      expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(mouseEvent);
      expect(Calculate.calculatePolarAngle).not.toHaveBeenCalled();
    });
  });
});
