import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { StylesOverviewGridColumnDefinition } from './styles-overview-grid-column-definition';

describe('StylesOverviewGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [StylesOverviewGridColumnDefinition],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      { propertyName: 'name', expected: { dataField: 'name', alignment: 'left', allowSorting: true, cssClass: 'read-only-cell', width: "20%" } },
      { propertyName: 'pointStyle', expected: { dataField: 'pointStyle', alignment: 'left', cssClass: 'read-only-cell', width: "10%" } },
      { propertyName: 'pointSize', expected: { dataField: 'pointSize', alignment: 'left', cssClass: 'read-only-cell', width: "10%" } },
      { propertyName: 'strokeWidth', expected: { dataField: 'strokeWidth', alignment: 'left', cssClass: 'read-only-cell', width: "15%" } },
      { propertyName: 'lineColor', expected: { dataField: 'lineColor', alignment: 'left', cssClass: 'read-only-cell', width: "10%" } },
      { propertyName: 'linePattern', expected: { dataField: 'linePattern', alignment: 'left', cssClass: 'read-only-cell', width: "10%" } },
      { propertyName: 'highlighterColor', expected: { dataField: 'highlighterColor', alignment: 'left', cssClass: 'read-only-cell', width: "13%" } },
      { propertyName: 'highlighterWidth', expected: { dataField: 'highlighterWidth', alignment: 'left', cssClass: 'read-only-cell', width: "12%" } },
    ];
    cases.forEach(testData => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(StylesOverviewGridColumnDefinition);
        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

});