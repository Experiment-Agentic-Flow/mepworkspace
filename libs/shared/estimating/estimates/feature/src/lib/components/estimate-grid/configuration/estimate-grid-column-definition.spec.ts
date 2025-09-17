import { inject, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { EstimateGridColumnDefinition } from './estimate-grid-column-definition';

describe('EstimateGridColumnDefinition', () => {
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
        EstimateGridColumnDefinition,
      ],
    });
  });

  it('should create', inject([EstimateGridColumnDefinition], (service: EstimateGridColumnDefinition) => {
    expect(service).toBeTruthy();
  }));

  const cases = [
    {
      propertyName: 'name',
      expected: {
        dataField: 'name',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowSearch: true,
        allowFiltering: false,
        width: '11%',
      },
    },
    {
      propertyName: 'estimateId',
      expected: {
        dataField: 'estimateid',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowSearch: true,
        allowFiltering: false,
        width: '11%',
      },
    },
    {
      propertyName: 'status',
      expected: {
        dataField: 'status',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowSearch: true,
        allowFiltering: false,
        calculateCellValue: () => 'calculateCellValue',
        width: '11%',
      },
    },
    {
      propertyName: 'submitByDate',
      expected: {
        dataField: 'dueDate',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowFiltering: false,
        width: '11%'
      },
    },
    {
      propertyName: 'industry',
      expected: {
        dataField: 'industry',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowSearch: true,
        allowFiltering: false,
        calculateCellValue: () => 'calculateCellValue',
        width: '11%'
      },
    },
    {
      propertyName: 'createdDate',
      expected: {
        dataField: 'createdDate',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowFiltering: false,
        width: '11%'
      },
    },
    {
      propertyName: 'createdBy',
      expected: {
        dataField: 'estimatorName',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowSearch: true,
        allowFiltering: false,
        width: '11%'
      },
    },
    {
      propertyName: 'lastUpdatedDate',
      expected: {
        dataField: 'modifiedDate',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowFiltering: false,
        width: '11%'
      },
    },
    {
      propertyName: 'lastOpenedDate',
      expected: {
        dataField: 'lastOpenedDate',
        cssClass: 'read-only-cell',
        allowSorting: true,
        allowFiltering: false,
        width: '11%'
      },
    },
    {
      propertyName: 'projectName',
      expected: {
        dataField: 'projectName',
        cssClass: 'read-only-cell',
        allowSorting: true,
        allowSearch: true,
        allowFiltering: false,
        width: '11%'
      },
    },

    {
      propertyName: 'projectId',
      expected: {
        dataField: 'projectId',
        cssClass: 'read-only-cell',
        allowSorting: true,
        allowSearch: true,
        allowFiltering: false,
        width: '11%'
      },
    },
  ];
  cases.forEach((testData) => {
    it(`should provide the ${testData.propertyName} column`, () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => {
        return <any>'caption';
      };

      const definitions = TestBed.inject(EstimateGridColumnDefinition);

      Object.keys(testData.expected).forEach((key) => {
        if (key !== 'calculateCellValue') {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        }
      });
    });
  });

  it(`should return the right value for calculateCellValue`, () => {
    const expectedText = 'calculateCellValue';

    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = () => {
      return <any>'calculateCellValue';
    };

    const definitions = TestBed.inject(EstimateGridColumnDefinition);

    expect(definitions['status'].calculateCellValue({ status: 'foo' })).toEqual(expectedText);
    expect(definitions['industry'].calculateCellValue({ industry: 'bar' })).toEqual(expectedText);
  });

  it(`calculateCellValue should not throw for undefined rowData property value`, () => {
    const definition = TestBed.inject(EstimateGridColumnDefinition);

    expect(() => {
      definition.status.calculateCellValue({});
      definition.industry.calculateCellValue({});
    }).not.toThrow();
  });
});
