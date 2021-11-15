import { Scale } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsConstants } from './config/annotation-constants';
const { OBJECT_CONSTANTS } = AnnotationsConstants;

export default class ObjectValidator {
  static isValidUoM(uom: any) {
    if (uom && uom.id && uom.name && uom.abbreviation) {
      return true;
    }

    return false;
  }

  static isValidScale(scale: Scale): boolean {
    if (!scale || scale.scaleType === null || scale.scaleType === undefined) {
      return false;
    }

    if (typeof scale.scaleType === 'string' && scale.scaleType.trim() !== 'NoScale') {
      return false;
    }

    switch (scale.scaleType) {
      case 'NoScale': {
        return Boolean(
          scale.name && scale.screenLength === 0 && scale.drawingLength === 0 && scale.drawingUoM && scale.screenUoM
        );
      }
      default: {
        return Boolean(
          scale.name &&
            scale.screenLength &&
            scale.drawingLength &&
            ObjectValidator.isValidUoM(scale.drawingUoM) &&
            ObjectValidator.isValidUoM(scale.screenUoM)
        );
      }
    }
  }

  static objectEnsureIsValid(obj) {
    if (obj.type === 'circle') {
      if ((obj.radius || 0) < OBJECT_CONSTANTS.MIN.RADIUS) {
        obj.radius = OBJECT_CONSTANTS.DEFAULT.RADIUS;
      }
    }
  }
}
