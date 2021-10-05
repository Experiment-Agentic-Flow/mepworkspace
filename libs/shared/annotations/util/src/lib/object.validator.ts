import { Scale, ScaleType } from '@hcworkspace/data-models/estimate-models';
import { SCALE_TYPE } from '@hcworkspace/shared/drawings/data-access';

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
   
    if ( typeof scale.scaleType === 'string' && scale.scaleType.trim() !== 'NoScale' ) {
      return false   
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
}
