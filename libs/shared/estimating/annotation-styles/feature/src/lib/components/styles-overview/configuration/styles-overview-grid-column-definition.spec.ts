import { TestBed } from '@angular/core/testing';
import { IndustryType, LinePatternType } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { StylesOverviewGridColumnDefinition } from './styles-overview-grid-column-definition';

describe('StylesOverviewGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        StylesOverviewGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          alignment: 'left',
          allowSorting: true,
          cssClass: 'read-only-cell',
          width: '10%',
        },
      },
      {
        propertyName: 'industries',
        expected: {
          dataField: 'industries',
          alignment: 'left',
          allowSorting: true,
          cssClass: 'read-only-cell',
          width: '20%',
        },
      },
      {
        propertyName: 'pointStyle',
        expected: { dataField: 'pointStyle', alignment: 'left', cssClass: 'read-only-cell', width: '7%' },
      },
      {
        propertyName: 'pointSize',
        expected: { dataField: 'pointSize', alignment: 'left', cssClass: 'read-only-cell', width: '10%' },
      },
      {
        propertyName: 'strokeWidth',
        expected: { dataField: 'strokeWidth', alignment: 'left', cssClass: 'read-only-cell', width: '10%' },
      },
      {
        propertyName: 'lineColor',
        expected: { dataField: 'lineColor', alignment: 'left', cssClass: 'read-only-cell', width: '10%' },
      },
      {
        propertyName: 'linePattern',
        expected: { dataField: 'linePattern', alignment: 'left', cssClass: 'read-only-cell', width: '10%' },
      },
      {
        propertyName: 'highlighterColor',
        expected: { dataField: 'highlighterColor', alignment: 'left', cssClass: 'read-only-cell', width: '13%' },
      },
      {
        propertyName: 'highlighterWidth',
        expected: { dataField: 'highlighterWidth', alignment: 'left', cssClass: 'read-only-cell', width: '12%' },
      },
    ];
    cases.forEach((testData) => {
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

  describe('calculateCellValue', () => {
    [
      { linePattern: LinePatternType.Solid, translation: 'Solid' },
      { linePattern: LinePatternType.Dashed, translation: 'Dashed' },
      { linePattern: LinePatternType.Dotted, translation: 'Dotted' },
      { linePattern: LinePatternType.DashDot, translation: 'Dash Dot' },
    ].forEach(({ linePattern, translation }) => {
      it(`should set the linePattern name based on the rowsdata ${translation} enum value`, () => {
        const definitions = TestBed.inject(StylesOverviewGridColumnDefinition);
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>`${translation}`;
        };

        expect(definitions['linePattern'].calculateCellValue({ linePattern: linePattern })).toEqual(`${translation}`);
      });
    });

    it(`should set translated and joined with commas industries`, () => {
      const definitions = TestBed.inject(StylesOverviewGridColumnDefinition);
      const transloco = TestBed.inject(TranslocoService);
      spyOn(transloco, 'translate')
        .withArgs('stylesFeature.style.electrical')
        .and.returnValue('Electrical')
        .withArgs('stylesFeature.style.mechanical')
        .and.returnValue('Mechanical');

      const translatedJoinedIndustries = definitions['industries'].calculateCellValue({
        industries: [IndustryType.Electrical, IndustryType.Mechanical],
      });

      expect(translatedJoinedIndustries).toEqual('Electrical, Mechanical');
    });
  });
});
