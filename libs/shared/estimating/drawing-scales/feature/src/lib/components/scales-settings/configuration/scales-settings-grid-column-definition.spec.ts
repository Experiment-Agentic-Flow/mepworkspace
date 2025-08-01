import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@jsverse/transloco-locale';
import { ScalesSettingsGridColumnDefinition } from './scales-settings-grid-column-definition';

describe('ScalesSettingsGridColumnDefinition', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
    getLocale() {
      return 'nl-NL';
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [
        ScalesSettingsGridColumnDefinition,
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
      ],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'name',
        expected: { dataField: 'name', alignment: 'left', cssClass: 'read-only-cell', width: '35%' },
      },
      {
        propertyName: 'screenLength',
        expected: { dataField: 'screenLength', alignment: 'left', cssClass: 'read-only-cell', width: '35%' },
      },
      {
        propertyName: 'drawingLength',
        expected: { dataField: 'drawingLength', alignment: 'left', cssClass: 'read-only-cell', width: '30%' },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);
        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('calculateCellValue', () => {
    it(`should set the screenLength based on the rowData`, () => {
      const screenLength = '5,23 Inches';
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'Inches';
      };
      jest.spyOn(translocoLocaleServiceStub, 'localizeNumber').mockReturnValue('5,23');

      expect(definitions['screenLength'].calculateCellValue({ screenLength: 5.23, screenUnitType: 'Inches' })).toEqual(
        screenLength
      );
    });

    it(`should set the item drawingLength based on the rowData`, () => {
      const drawingLength = '5,23 Meters';
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'Meters';
      };
      jest.spyOn(translocoLocaleServiceStub, 'localizeNumber').mockReturnValue('5,23');

      expect(
        definitions['drawingLength'].calculateCellValue({ drawingLength: 5.23, drawingUnitType: 'Meters' })
      ).toEqual(drawingLength);
    });
  });

  describe('calculateSortValue', () => {
    it(`should set the screenLength based on the rowData for correct sorting`, () => {
      const expectedSortValue = '5 Meters';
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);

      let colName = 'screenLength';
      expect(definitions[colName].calculateSortValue({ screenLength: 5, screenUnitType: 'Meters' })).toEqual(
        expectedSortValue
      );
    });

    it(`should set the drawingLength based on the rowData for correct sorting`, () => {
      const expectedSortValue = '5 Meters';
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);

      let colName = 'drawingLength';
      expect(definitions[colName].calculateSortValue({ drawingLength: 5, drawingUnitType: 'Meters' })).toEqual(
        expectedSortValue
      );
    });
  });

  describe('sortingMethod', () => {
    it(`should sort screenLength by imperial before metric`, () => {
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);

      let colName = 'screenLength';
      expect(definitions[colName].sortingMethod('1 Imperial_Inches', '1 Metric_Centimeters')).toEqual(-1);
    });

    it(`should sort screenLength by imperial before metric`, () => {
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);

      let colName = 'screenLength';
      expect(definitions[colName].sortingMethod('1 Metric_Centimeters', '1 Imperial_Inches')).toEqual(1);
    });

    it(`should sort screenLength by smallest number value if both values are have the same unit type`, () => {
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);

      let colName = 'screenLength';
      expect(definitions[colName].sortingMethod('0.123456 Imperial_Inches', '0.23456 Imperial_Inches')).toEqual(-1);
    });

    it(`should sort screenLength by smallest number value if both values are have the same unit type`, () => {
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);

      let colName = 'screenLength';
      expect(definitions[colName].sortingMethod('0.23456 Metric_Centimeters', '0.123456 Metric_Centimeters')).toEqual(
        1
      );
    });

    it(`should not sort screenLength if both values are the same`, () => {
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);

      let colName = 'screenLength';
      expect(definitions[colName].sortingMethod('0.23456 Metric_Centimeters', '0.23456 Metric_Centimeters')).toEqual(0);
    });

    it(`should return -1 if first value is falsy and second value is valid`, () => {
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);

      let colName = 'screenLength';
      expect(definitions[colName].sortingMethod(null, '0.123456 Metric_Centimeters')).toEqual(-1);
    });

    it(`should return 0 if both values are falsy`, () => {
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);

      let colName = 'screenLength';
      expect(definitions[colName].sortingMethod(null, '')).toEqual(0);
    });

    it(`should return 1 if first value is valid but second value is falsy`, () => {
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);

      let colName = 'screenLength';
      expect(definitions[colName].sortingMethod('0.123456 Metric_Centimeters', null)).toEqual(1);
    });

    it(`should sort drawingLength by imperial before metric`, () => {
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);

      let colName = 'drawingLength';
      expect(definitions[colName].sortingMethod('1 Imperial_Feet', '1 Metric_Meter')).toEqual(-1);
    });

    it(`should sort drawingLength by imperial before metric`, () => {
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);

      let colName = 'drawingLength';
      expect(definitions[colName].sortingMethod('1 Metric_Meter', '1 Imperial_Feet')).toEqual(1);
    });

    it(`should sort drawingLength by smallest number value if both values are have the same unit type`, () => {
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);

      let colName = 'drawingLength';
      expect(definitions[colName].sortingMethod('0.123456 Imperial_Feet', '0.23456 Imperial_Feet')).toEqual(-1);
    });

    it(`should sort drawingLength by smallest number value if both values are have the same unit type`, () => {
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);

      let colName = 'drawingLength';
      expect(definitions[colName].sortingMethod('0.23456 Metric_Meter', '0.123456 Metric_Meter')).toEqual(1);
    });

    it(`should not sort drawingLength if both values are the same`, () => {
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);

      let colName = 'drawingLength';
      expect(definitions[colName].sortingMethod('0.23456 Metric_Meter', '0.23456 Metric_Meter')).toEqual(0);
    });
  });
});
