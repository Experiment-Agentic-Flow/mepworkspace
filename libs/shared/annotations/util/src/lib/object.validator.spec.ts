import ObjectValidator from './object.validator';
import ObjectsHelper from './../../test/helpers/objects-helper.spec';
import { ScaleType } from '@hcworkspace/data-models/estimate-models';

describe('ObjectValidator', () => {
  it('should create an instance', () => {
    expect(new ObjectValidator()).toBeTruthy();
  });

  describe('Scale', function () {
    let scale: any;

    beforeEach(function () {
      scale = ObjectsHelper.getScale();
    });

    [ScaleType.Metric, ScaleType.Imperial, ScaleType.Custom, ScaleType.Calibrated].forEach(function (value) {
      it(`should valid scale for scaleTyle = ${value}`, function () {         
        scale.scaleType = value;
        expect(ObjectValidator.isValidScale(scale)).toEqual(true);
      });
    });
    
    it("should valid scale for scaleTyle = 'NoScale'", function () {
      scale.scaleType = 'NoScale';
      scale.screenLength = 0;
      scale.drawingLength = 0;
      expect(ObjectValidator.isValidScale(scale)).toEqual(true);
    });

    [null, undefined].forEach(function (value) {
      it(`should invalid scale for scale = ${value}`, function () {
        expect(ObjectValidator.isValidScale(value)).toEqual(false);
      });
    });

    [null, undefined, '', 'Architectural', 'NoScale'].forEach(function (value) {
      it(`should invalid scale for scaleTyle = ${value}`, function () {
        scale.scaleType = value;
        expect(ObjectValidator.isValidScale(scale)).toEqual(false);
      });
    });

    ['NoScale', ScaleType.Metric].forEach(function (scaleType) {
      ['name', 'scaleType', 'screenLength', 'drawingLength', 'drawingUoM', 'screenUoM'].forEach(function (propName) {
        it(`should invalid scale with scaleTyle = '${scaleType}' and invalid property ='${propName}'`, function () {
          scale.scaleType = scaleType;
          scale[propName] = null;

          expect(ObjectValidator.isValidScale(scale)).toEqual(false);
        });
      });
    });
  });

  describe('UoM', function () {
    let uom: any;

    beforeEach(function () {
      uom = ObjectsHelper.getScale().drawingUoM;
    });

    it('should valid UoM', function () {
      expect(ObjectValidator.isValidUoM(uom)).toEqual(true);
    });

    [null, undefined, ''].forEach(function (uom) {
      it(`should invalid UoM = '${uom}'`, function () {
        expect(ObjectValidator.isValidUoM(uom)).toEqual(false);
      });
    });

    ['id', 'name', 'abbreviation'].forEach(function (propName) {
      it(`should invalid UoM for invalid ${propName}`, function () {
        uom[propName] = null;

        expect(ObjectValidator.isValidUoM(uom)).toEqual(false);
      });
    });
  });
});
