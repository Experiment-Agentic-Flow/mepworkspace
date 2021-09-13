import { AnnotationCanvas } from 'fabric/fabric-impl';
import ActiveCanvas from '../+state/active-canvas';
import { ActiveKeys } from '../+state/active-keys';
import Config from '../config/config';
import Calculate from './calculate';
import { PolarUtils } from './utilities.polar';

describe('PolarUtils', () => {
  beforeEach(() => {
    ActiveCanvas.foregroundCanvas = {
      getPointer: jasmine.createSpy('ActiveCanvas.canvas.getPointer') as any,
    } as AnnotationCanvas;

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

        expect(PolarUtils.isPolarActive()).toBe(testCase.expected);
      })
    );
  });

  describe('getPointerOrPolarCoords()', () => {
    it('if polar is active, should return calculated polar coords', () => {
      spyOn(PolarUtils, 'isPolarActive').and.returnValue(true);
      (Calculate.calculatePolarAngle as jasmine.Spy).and.returnValue({ x2: 12, y2: 34 });
      (ActiveCanvas.foregroundCanvas.getPointer as jasmine.Spy).and.returnValue({ x: 56, y: 78 });
      const mouseEvent = new MouseEvent('test:mouse:up');

      const result = PolarUtils.getPointerOrPolarCoords(mouseEvent, 321, 654);

      expect(result).toEqual({ x: 12, y: 34 });
      expect(ActiveCanvas.foregroundCanvas.getPointer).toHaveBeenCalledWith(mouseEvent);
      expect(Calculate.calculatePolarAngle).toHaveBeenCalledWith(321, 654, 56, 78);
    });

    it('if polar is NOT active, should return pointer coords', () => {
      spyOn(PolarUtils, 'isPolarActive').and.returnValue(false);
      (ActiveCanvas.foregroundCanvas.getPointer as jasmine.Spy).and.returnValue({ x: 56, y: 78 });
      const mouseEvent = new MouseEvent('test:mouse:up');

      const result = PolarUtils.getPointerOrPolarCoords(mouseEvent, 321, 654);

      expect(result).toEqual({ x: 56, y: 78 });
      expect(ActiveCanvas.foregroundCanvas.getPointer).toHaveBeenCalledWith(mouseEvent);
      expect(Calculate.calculatePolarAngle).not.toHaveBeenCalled();
    });
  });

  describe('getPolarCoords()', () => {
    it('if polar is active, should return calculated polar coords', () => {
      spyOn(PolarUtils, 'isPolarActive').and.returnValue(true);
      (Calculate.calculatePolarAngle as jasmine.Spy).and.returnValue({ x2: 12, y2: 34 });

      const result = PolarUtils.getPolarCoords({ x: 56, y: 78 }, 321, 654);

      expect(result).toEqual({ x: 12, y: 34 });
      expect(Calculate.calculatePolarAngle).toHaveBeenCalledWith(321, 654, 56, 78);
    });

    it('if polar is NOT active, should return pointer coords', () => {
      spyOn(PolarUtils, 'isPolarActive').and.returnValue(false);

      const result = PolarUtils.getPolarCoords({ x: 56, y: 78 }, 321, 654);

      expect(result).toEqual({ x: 56, y: 78 });
      expect(Calculate.calculatePolarAngle).not.toHaveBeenCalled();
    });
  });
});
