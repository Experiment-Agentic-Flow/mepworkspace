import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { LayerTemplatesGridColumnDefinition } from './layer-templates.column.definition';
import { IndustriesApi } from '@hcworkspace/shared/estimating/industries/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';

describe('LayerTemplatesGridColumnDefinition', () => {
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
      providers: [LayerTemplatesGridColumnDefinition, { provide: IndustriesApi, useFactory: () => industriesApi }],
    });
  });

  describe('should return the name, industry and description columns', () => {
    const columns = [
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          cssClass: 'read-only-cell',
          width: '300px',
          allowSorting: true,
          sortOrder: 'asc',
          allowSearch: true,
        },
      },
      {
        propertyName: 'industries',
        expected: {
          dataField: 'industries',
          cssClass: 'read-only-cell',
          width: '200px',
          allowSorting: true,
          allowSearch: true,
        },
      },
      {
        propertyName: 'description',
        expected: {
          dataField: 'description',
          cssClass: 'read-only-cell',
          width: '*',
          allowSorting: true,
          allowSearch: true,
        },
      },
    ];
    columns.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(LayerTemplatesGridColumnDefinition);
        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
  describe('sortingMethod', () => {
    it('should return -1 when value1 is undefine', () => {
      const definitions = TestBed.inject(LayerTemplatesGridColumnDefinition);
      const nameColumn = definitions.name;

      const result = nameColumn.sortingMethod(undefined, 'test-2');
      expect(result).toBe(-1);
    });

    it('should return 0 when value 1 & value2 are undefine', () => {
      const definitions = TestBed.inject(LayerTemplatesGridColumnDefinition);
      const nameColumn = definitions.name;

      const result = nameColumn.sortingMethod(undefined, undefined);
      expect(result).toBe(0);
    });

    it('should return 1 when value2 is undefine', () => {
      const definitions = TestBed.inject(LayerTemplatesGridColumnDefinition);
      const nameColumn = definitions.name;

      const result = nameColumn.sortingMethod('test-1', undefined);
      expect(result).toBe(1);
    });

    it('should return zero if two strings are equal', () => {
      const definitions = TestBed.inject(LayerTemplatesGridColumnDefinition);
      const nameColumn = definitions.name;

      const result = nameColumn.sortingMethod('test-1', 'test-1');
      expect(result).toBe(0);
    });

    it('should return -1 if values are different by numeric ascending', () => {
      const definitions = TestBed.inject(LayerTemplatesGridColumnDefinition);
      const nameColumn = definitions.name;

      const result = nameColumn.sortingMethod('test 1', 'test 2');
      expect(result).toBe(-1);
    });

    it('should return 1 if values are different by numeric descending', () => {
      const definitions = TestBed.inject(LayerTemplatesGridColumnDefinition);
      const nameColumn = definitions.name;

      const result = nameColumn.sortingMethod('test 2', 'test 1');
      expect(result).toBe(1);
    });

    it('should return -1 when comparing string arrays ascending', () => {
      const definitions = TestBed.inject(LayerTemplatesGridColumnDefinition);
      const industriesColumn = definitions.industries;

      const result = industriesColumn.sortingMethod(['test 1', 'test 2'], ['test 2', 'test 3']);
      expect(result).toBe(-1);
    });

    it('should return 1 when comparing string arrays descending', () => {
      const definitions = TestBed.inject(LayerTemplatesGridColumnDefinition);
      const industriesColumn = definitions.industries;

      const result = industriesColumn.sortingMethod(['test 4', 'test 5'], ['test 2', 'test 3']);
      expect(result).toBe(1);
    });

    it(`should set translated and joined with commas industries`, () => {
      const definitions = TestBed.inject(LayerTemplatesGridColumnDefinition);

      const translatedJoinedIndustries = definitions['industries'].calculateCellValue({
        industries: [Industry.Electrical, Industry.Mechanical],
      });

      expect(translatedJoinedIndustries).toEqual('Electrical, Mechanical');
    });

    it(`should set industry key when no translation found and joined with commas industries`, () => {
      const definitions = TestBed.inject(LayerTemplatesGridColumnDefinition);

      const translatedJoinedIndustries = definitions['industries'].calculateCellValue({
        industries: [Industry.GeneralConstruction, Industry.SheetMetal],
      });

      expect(translatedJoinedIndustries).toEqual('GeneralConstruction, SheetMetal');
    });
  });
});
