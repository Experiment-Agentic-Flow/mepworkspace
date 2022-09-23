import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { ScalesSettingsGridColumnDefinition } from './scales-settings-grid-column-definition';

describe('ScalesSettingsGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [ScalesSettingsGridColumnDefinition],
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
      const screenLength = '5 Inches';
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'Inches';
      };
      expect(definitions['screenLength'].calculateCellValue({ screenLength: 5, screenUnitType: 'Inches' })).toEqual(
        screenLength
      );
    });

    it(`should set the item drawingLength based on the rowData`, () => {
      const drawingLength = '5 Meters';
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'Meters';
      };

      expect(
        definitions['drawingLength'].calculateCellValue({ drawingLength: 5, drawingUnitType: 'Meters' })
      ).toEqual(drawingLength);
    });
  });

  describe('calculateSortValue', () => {
    it(`should set the screenLength based on the rowData for correct sorting`, () => {
      const expectedSortValue = 'Meters 00000000000500';
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);

      let colName = 'screenLength';
      expect(definitions[colName].calculateSortValue({ screenLength: 5, screenUnitType: 'Meters' })).toEqual(
        expectedSortValue
      );
    });

    it(`should set the drawingLength based on the rowData for correct sorting`, () => {
      const expectedSortValue = 'Meters 00000000000500';
      const definitions = TestBed.inject(ScalesSettingsGridColumnDefinition);

      let colName = 'drawingLength';
      expect(definitions[colName].calculateSortValue({ drawingLength: 5, drawingUnitType: 'Meters' })).toEqual(
        expectedSortValue
      );
    });
  });
});
