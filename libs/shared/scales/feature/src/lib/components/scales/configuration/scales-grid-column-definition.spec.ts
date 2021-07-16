import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { ScalesGridColumnDefinition } from './scales-grid-column-definition';

describe('ScalesGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [ScalesGridColumnDefinition],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {propertyName: 'name',  expected: { dataField: 'name', alignment: 'left',  allowSorting: true, cssClass: 'read-only-cell', width: "35%"  } },
      {propertyName: 'screenLength', expected: { dataField: 'screenLength', alignment: 'left',   allowSorting: true, cssClass: 'read-only-cell', width: "35%"  }},
      {propertyName: 'drawingLength', expected: { dataField: 'drawingLength', alignment: 'left',   allowSorting: true, cssClass: 'read-only-cell', width: "30%"  }},
       
    ];
    cases.forEach(testData => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(ScalesGridColumnDefinition);
         Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
  describe('calculateCellValue', () => {
    it(`should set the  screenLength based on the rowsdata`, () => {
      const screenLength = "5 Inches"
      const definitions = TestBed.inject(ScalesGridColumnDefinition);

      expect(definitions['screenLength'].calculateCellValue({screenLength:"5" ,screenLengthUoM:"Inches"})).toEqual(screenLength);
    });

    it(`should set the item drawingLength based on the rowsdata`, () => {
      const drawingLength = "5 Meters"
      const definitions = TestBed.inject(ScalesGridColumnDefinition);

      expect(definitions['drawingLength'].calculateCellValue({drawingLength:"5" ,drawingUoM:"Meters"})).toEqual(drawingLength);
    });
  });
});
