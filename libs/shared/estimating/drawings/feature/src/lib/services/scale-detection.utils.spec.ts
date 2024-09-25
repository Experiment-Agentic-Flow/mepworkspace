import { DETECTED_SCALE_NAME_NOT_FOUND, Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { getDrawingScaleDetectionStatus, isDetectedScaleInUse, isDetectedScaleNotFound } from './scale-detection.utils';

describe('scale detection utils', () => {
  describe('getDrawingScaleDetectionStatus', () => {
    it('should return none if given drawing is undefined', () => {
      const drawing = undefined as Drawing;

      expect(getDrawingScaleDetectionStatus(drawing)).toEqual('none');
      expect(isDetectedScaleInUse(drawing)).toBe(false);
      expect(isDetectedScaleNotFound(drawing)).toBe(false);
    });

    it('should return false if detectedScaleName is undefined', () => {
      const drawing = { detectedScaleName: undefined } as Drawing;

      expect(getDrawingScaleDetectionStatus(drawing)).toEqual('none');
      expect(isDetectedScaleInUse(drawing)).toBe(false);
      expect(isDetectedScaleNotFound(drawing)).toBe(false);
    });

    it('should return notDetected if detectedScaleName is DETECTED_SCALE_NAME_NOT_FOUND', () => {
      const drawing = { detectedScaleName: DETECTED_SCALE_NAME_NOT_FOUND } as Drawing;

      expect(getDrawingScaleDetectionStatus(drawing)).toEqual('notDetected');
      expect(isDetectedScaleInUse(drawing)).toBe(false);
      expect(isDetectedScaleNotFound(drawing)).toBe(true);
    });

    it('should return detectedNotInUse if detectedScaleName is not equal to scale name', () => {
      const drawing = { detectedScaleName: 'detected-scale', scale: { name: 'not-detected-scale' } } as Drawing;

      expect(getDrawingScaleDetectionStatus(drawing)).toEqual('detectedNotInUse');
      expect(isDetectedScaleInUse(drawing)).toBe(false);
      expect(isDetectedScaleNotFound(drawing)).toBe(false);
    });

    it('should return detectedInUseNotVerified if detectedScaleName is equal to scale name but isScaleDetectionVerified is false', () => {
      const drawing = {
        detectedScaleName: 'detected-scale',
        scale: { name: 'detected-scale' },
        isScaleDetectionVerified: false,
      } as Drawing;

      expect(getDrawingScaleDetectionStatus(drawing)).toEqual('detectedInUseNotVerified');
      expect(isDetectedScaleInUse(drawing)).toBe(true);
      expect(isDetectedScaleNotFound(drawing)).toBe(false);
    });

    it('should return detectedInUseNotVerified if detectedScaleName is equal to scale name and isScaleDetectionVerified is not true', () => {
      const drawing = {
        detectedScaleName: 'detected-scale',
        scale: { name: 'detected-scale' },
        isScaleDetectionVerified: false,
      } as Drawing;

      expect(getDrawingScaleDetectionStatus(drawing)).toEqual('detectedInUseNotVerified');
      expect(isDetectedScaleInUse(drawing)).toBe(true);
      expect(isDetectedScaleNotFound(drawing)).toBe(false);
    });

    it('should return detectedInUseVerified if detectedScaleName is equal to scale name and isScaleDetectionVerified is true', () => {
      const drawing = {
        detectedScaleName: 'detected-scale',
        scale: { name: 'detected-scale' },
        isScaleDetectionVerified: true,
      } as Drawing;

      expect(getDrawingScaleDetectionStatus(drawing)).toEqual('detectedInUseVerified');
      expect(isDetectedScaleInUse(drawing)).toBe(true);
      expect(isDetectedScaleNotFound(drawing)).toBe(false);
    });
  });
});
