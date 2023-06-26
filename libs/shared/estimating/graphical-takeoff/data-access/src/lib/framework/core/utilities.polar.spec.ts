import { AnnotationCanvas } from 'fabric/fabric-impl';
import ActiveCanvas from '../+state/active-canvas';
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
      { polarMode: true, override: false, expected: true },
      { polarMode: false, override: false, expected: false },
      { polarMode: true, override: true, expected: false },
      { polarMode: false, override: true, expected: true },
    ].forEach((testCase) =>
      it(`should return ${testCase.expected} if ActiveCanvas.polarMode is ${testCase.polarMode} and override is ${testCase.override}`, () => {
        PolarUtils.polarMode = testCase.polarMode;
        PolarUtils.override = testCase.override;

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
      expect((ActiveCanvas.foregroundCanvas.getPointer as jasmine.Spy).calls.argsFor(0)).toEqual([mouseEvent]);
      expect(Calculate.calculatePolarAngle).toHaveBeenCalledWith(321, 654, 56, 78);
    });

    it('if polar is NOT active, should return pointer coords', () => {
      spyOn(PolarUtils, 'isPolarActive').and.returnValue(false);
      (ActiveCanvas.foregroundCanvas.getPointer as jasmine.Spy).and.returnValue({ x: 56, y: 78 });
      const mouseEvent = new MouseEvent('test:mouse:up');

      const result = PolarUtils.getPointerOrPolarCoords(mouseEvent, 321, 654);

      expect(result).toEqual({ x: 56, y: 78 });
      expect((ActiveCanvas.foregroundCanvas.getPointer as jasmine.Spy).calls.argsFor(0)).toEqual([mouseEvent]);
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
