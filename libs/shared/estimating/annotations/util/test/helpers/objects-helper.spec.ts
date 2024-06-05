import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';

describe('keep jest happy', () => {
  it('it does not like spec files with no tests', () => {
    expect(new ObjectsHelper()).toBeDefined();
  });
});

export default class ObjectsHelper {
  static getOldScale() {
    const oldScale = this.createScaleObject('old', ScaleType.Metric, false);
    return oldScale;
  }

  static getScale() {
    const newScale = this.createScaleObject('new', ScaleType.Metric, false);

    return newScale;
  }

  static getIsoScale() {
    let isoScale = this.createScaleObject('iso', ScaleType.NoScale, false);

    return isoScale;
  }

  private static createScaleObject(prefixName: string, scaleType: ScaleType, isMetric: boolean) {
    const scale: Scale = {
      id: prefixName + 'ScaleId',
      name: prefixName + 'ScaleName',
      drawingLength: 5,
      screenLength: 5,
      scaleType: scaleType,
      drawingUoM: this.createUoMObject(true, isMetric),
      screenUoM: this.createUoMObject(false, isMetric),
    };

    return scale;
  }

  private static createUoMObject(isDrawingUoM: boolean, isMetric: boolean) {
    if (isMetric) {
      return {
        id: 'uomMetricId',
        abbreviation: 'cm',
        isMetric: true,
        name: 'Centimeters',
      };
    } else {
      if (isDrawingUoM) {
        return {
          id: 'drawingUomId',
          abbreviation: 'ft',
          isMetric: false,
          name: 'Feet',
        };
      } else {
        return {
          id: 'screenUoMId',
          abbreviation: 'In',
          isMetric: false,
          name: 'Inches',
        };
      }
    }
  }
}
