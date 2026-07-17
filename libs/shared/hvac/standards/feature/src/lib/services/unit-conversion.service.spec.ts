import { waitForAsync, TestBed } from '@angular/core/testing';
import { MeasurementType, UnitConversionService } from './unit-conversion.service';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/hvac/hvac-settings/feature';

describe('UnitConversionService', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
    getLocale() {
      return 'en-US';
    },
  };
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      providers: [
        UnitConversionService,
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
        {
          provide: StateService,
          useValue: {
            userSettings$: of({
              measurementUnit: 'MetricScale',
            }),
          },
        },
      ],
    });
  }));

  describe('convertToDisplay', () => {
    const cases = [
      {
        isMetric: true,
        valueToConvert: 10,
        expectedValue: 10000,
        measurementType: MeasurementType.Length,
        formatOptions: { maximumFractionDigits: 0, minimumFractionDigits: 0 },
      },
      {
        isMetric: false,
        valueToConvert: 10,
        expectedValue: 394,
        measurementType: MeasurementType.Length,
        formatOptions: { maximumFractionDigits: 0, minimumFractionDigits: 0 },
      },
      {
        isMetric: true,
        valueToConvert: 10,
        expectedValue: 10,
        measurementType: MeasurementType.MassPerArea,
        formatOptions: { maximumFractionDigits: 5, minimumFractionDigits: 5 },
      },
      {
        isMetric: false,
        valueToConvert: 10,
        expectedValue: 2.048161436196288,
        measurementType: MeasurementType.MassPerArea,
        formatOptions: { maximumFractionDigits: 5, minimumFractionDigits: 5 },
      },
      {
        isMetric: true,
        valueToConvert: 10,
        expectedValue: 10,
        measurementType: MeasurementType.UnitlessPerMass,
        formatOptions: { maximumFractionDigits: 4, minimumFractionDigits: 4 },
      },
      {
        isMetric: false,
        valueToConvert: 10,
        expectedValue: 4.535923700000001,
        measurementType: MeasurementType.UnitlessPerMass,
        formatOptions: { maximumFractionDigits: 4, minimumFractionDigits: 4 },
      },
      {
        isMetric: true,
        valueToConvert: NaN,
        expectedValue: NaN,
        measurementType: MeasurementType.UnitlessPerMass,
        formatOptions: { maximumFractionDigits: 5, minimumFractionDigits: 5 },
      },
    ];
    cases.forEach((testData) => {
      it('Should call unitConversionService', () => {
        const unitConversionService = TestBed.inject(UnitConversionService);
        unitConversionService.isMetric = testData.isMetric;
        let actualValue = unitConversionService.convertToDisplay(testData.valueToConvert, testData.measurementType);

        expect(actualValue).toEqual(testData.expectedValue);
      });
    });
  });

  describe('convertToSave', () => {
    const cases = [
      {
        isMetric: true,
        valueToConvert: 1234,
        expectedValue: 1.234,
        measurementType: MeasurementType.Length,
        formatOptions: { maximumFractionDigits: 6, minimumFractionDigits: 6 },
      },
      {
        isMetric: false,
        valueToConvert: 393.7007874015748,
        expectedValue: 10,
        measurementType: MeasurementType.Length,
        formatOptions: { maximumFractionDigits: 6, minimumFractionDigits: 6 },
      },
      {
        isMetric: true,
        valueToConvert: 10,
        expectedValue: 10,
        measurementType: MeasurementType.MassPerArea,
        formatOptions: { maximumFractionDigits: 6, minimumFractionDigits: 6 },
      },
      {
        isMetric: false,
        valueToConvert: 10,
        expectedValue: 48.824276,
        measurementType: MeasurementType.MassPerArea,
        formatOptions: { maximumFractionDigits: 6, minimumFractionDigits: 6 },
      },
      {
        isMetric: true,
        valueToConvert: 10,
        expectedValue: 10,
        measurementType: MeasurementType.UnitlessPerMass,
        formatOptions: { maximumFractionDigits: 5, minimumFractionDigits: 5 },
      },
      {
        isMetric: false,
        valueToConvert: 10,
        expectedValue: 22.04623,
        measurementType: MeasurementType.UnitlessPerMass,
        formatOptions: { maximumFractionDigits: 5, minimumFractionDigits: 5 },
      },
      {
        isMetric: true,
        valueToConvert: NaN,
        expectedValue: NaN,
        measurementType: MeasurementType.UnitlessPerMass,
        formatOptions: { maximumFractionDigits: 6, minimumFractionDigits: 6 },
      },
    ];
    cases.forEach((testData) => {
      it('Should call unitConversionService', () => {
        const unitConversionService = TestBed.inject(UnitConversionService);

        unitConversionService.isMetric = testData.isMetric;
        let actualValue = unitConversionService.convertToSave(testData.valueToConvert, testData.measurementType);

        if (!Number.isNaN(testData.expectedValue)) {
          expect(actualValue).toBe(testData.expectedValue);
        } else {
          expect(actualValue).toBeNaN();
        }
      });
    });
  });

  describe('convertToLocaleNumberFormat', () => {
    const cases = [
      {
        isMetric: true,
        valueToConvert: 10,
        measurementType: MeasurementType.Length,
        formatOptions: { maximumFractionDigits: 0, minimumFractionDigits: 0 },
      },
      {
        isMetric: true,
        valueToConvert: 10,
        measurementType: MeasurementType.MassPerArea,
        formatOptions: { maximumFractionDigits: 5, minimumFractionDigits: 5 },
      },
      {
        valueToConvert: 10,
        measurementType: MeasurementType.UnitlessPerMass,
        formatOptions: { maximumFractionDigits: 4, minimumFractionDigits: 4 },
      },
      {
        valueToConvert: NaN,
        expectedValue: NaN,
        measurementType: MeasurementType.UnitlessPerMass,
        formatOptions: { maximumFractionDigits: 5, minimumFractionDigits: 5 },
      },
    ];
    cases.forEach((testData) => {
      it('Should call unitConversionService', () => {
        const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
        const unitConversionService = TestBed.inject(UnitConversionService);
        jest.spyOn(translocoLocaleService, 'localizeNumber').mockClear();
        unitConversionService.convertToLocaleNumberFormat(testData.valueToConvert, testData.measurementType);

        if (!Number.isNaN(testData.valueToConvert)) {
          expect(translocoLocaleService.localizeNumber).toHaveBeenCalledWith(
            testData.valueToConvert,
            'decimal',
            'en-US',
            testData.formatOptions
          );
        } else {
          expect(translocoLocaleService.localizeNumber).not.toHaveBeenCalled();
        }
      });
    });
  });

  describe('convertToInvariantNumber', () => {
    it('Should call convertToInvariantNumber', () => {
      const unitConversionService = TestBed.inject(UnitConversionService);
      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      jest.spyOn(translocoLocaleService, 'localizeNumber').mockReturnValue('1,222');

      let actualValue = unitConversionService.convertToInvariantNumber('12');

      expect(actualValue).toEqual(12);
    });
  });

  describe('getDisplayMinLongSideDimension', () => {
    const cases = [
      {
        isMetric: true,
        expectedValue: 25,
      },
      {
        isMetric: false,
        expectedValue: 1,
      },
    ];
    cases.forEach((testData) => {
      it('should return the minimum value according to the unit system', () => {
        const unitConversionService = TestBed.inject(UnitConversionService);
        unitConversionService.isMetric = testData.isMetric;

        const minValue = unitConversionService.getDisplayMinLongSideDimension();
        expect(minValue).toBe(testData.expectedValue);
      });
    });
  });

  describe('getDisplayMaxLongSideDimension', () => {
    const cases = [
      {
        isMetric: true,
        expectedValue: 9982,
      },
      {
        isMetric: false,
        expectedValue: 393,
      },
    ];
    cases.forEach((testData) => {
      it('should return the minimum value according to the unit system', () => {
        const unitConversionService = TestBed.inject(UnitConversionService);
        unitConversionService.isMetric = testData.isMetric;

        const maxValue = unitConversionService.getDisplayMaxLongSideDimension();
        expect(maxValue).toBe(testData.expectedValue);
      });
    });
  });
});
