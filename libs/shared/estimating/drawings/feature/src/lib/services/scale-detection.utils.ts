import { DETECTED_SCALE_NAME_NOT_FOUND, Drawing } from '@hcworkspace/shared/estimating/drawings/model';

export type ScaleDetectionStatus =
  | 'none'
  | 'notDetected'
  | 'detectedNotInUse'
  | 'detectedInUseNotVerified'
  | 'detectedInUseVerified';

export function getDrawingScaleDetectionStatus(drawing: Drawing): ScaleDetectionStatus {
  if (!drawing?.detectedScaleName) {
    return 'none';
  }

  if (drawing.detectedScaleName === DETECTED_SCALE_NAME_NOT_FOUND) {
    return 'notDetected';
  }

  if (drawing.detectedScaleName !== drawing.scale?.name) {
    return 'detectedNotInUse';
  }

  if (!drawing.isScaleDetectionVerified) {
    return 'detectedInUseNotVerified';
  }

  return 'detectedInUseVerified';
}

export function isDetectedScaleInUse(drawing: Drawing): boolean {
  const status = getDrawingScaleDetectionStatus(drawing);
  return status === 'detectedInUseNotVerified' || status === 'detectedInUseVerified';
}

export function isDetectedInUseNotVerified(drawing: Drawing): boolean {
  return  getDrawingScaleDetectionStatus(drawing) === 'detectedInUseNotVerified';
}

export function isDetectedScaleNotFound(drawing: Drawing): boolean {
  return getDrawingScaleDetectionStatus(drawing) === 'notDetected';
}