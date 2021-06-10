export default class ObjectValidator {
  static isValidUoM(uom: any) {
    if (uom && uom.id && uom.name && uom.abbreviation) {
      return true;
    }

    return false;
  }
  static isValidScale(scale: any): boolean {
    if (!scale || !scale.scaleType) {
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
}
