import { TestBed } from '@angular/core/testing';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { LinePatternType } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { StylesOverviewGridColumnDefinition } from './styles-overview-grid-column-definition';
import { IndustriesApi } from '@hcworkspace/shared/estimating/industries/api';

describe('StylesOverviewGridColumnDefinition', () => {
  let industriesApi: IndustriesApi;

  industriesApi = {
    getIndustries: () => [
      { type: Industry.Mechanical, name: 'Mechanical' },
      { type: Industry.Electrical, name: 'Electrical' },
      { type: Industry.GeneralConstruction, name: undefined },
      { type: Industry.SheetMetal, name: undefined },
    ],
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
      ],
      providers: [StylesOverviewGridColumnDefinition, { provide: IndustriesApi, useFactory: () => industriesApi }],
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

      const translatedJoinedIndustries = definitions['industries'].calculateCellValue({
        industries: [Industry.Electrical, Industry.Mechanical],
      });

      expect(translatedJoinedIndustries).toEqual('Electrical, Mechanical');
    });

    it(`should set industry key when no translation found and joined with commas industries`, () => {
      const definitions = TestBed.inject(StylesOverviewGridColumnDefinition);

      const translatedJoinedIndustries = definitions['industries'].calculateCellValue({
        industries: [Industry.GeneralConstruction, Industry.SheetMetal],
      });

      expect(translatedJoinedIndustries).toEqual('GeneralConstruction, SheetMetal');
    });
  });
});
