import { TestBed, inject } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EstimateGridColumnDefinition } from './estimate-grid-column-definition';

describe('EstimateGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        EstimateGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should create', inject([EstimateGridColumnDefinition], (service: EstimateGridColumnDefinition) => {
    expect(service).toBeTruthy();
  }));

  it('should format date', () => {
    const component = TestBed.inject(EstimateGridColumnDefinition);

    const expectedDate = '09/24/2020';
    const date = new Date(2020, 8, 24);

    const result = component.getDateFormatter(false).formatter(date);
    expect(result).toEqual(expectedDate);
  });
  it('should format date with time', () => {
    const component = TestBed.inject(EstimateGridColumnDefinition);

    const expectedDate = '09/24/2020, 08:20 AM';
    const date = new Date(2020, 8, 24,8,20,30);

    const result = component.getDateFormatter(true).formatter(date);
    expect(result).toEqual(expectedDate);
  });

  it('should return date if date is valid while parsing it', () => {
    const component = TestBed.inject(EstimateGridColumnDefinition);

    const date = new Date(2020, 8, 24);
    spyOn(component.dateFns, 'parse').and.returnValues(date);
    spyOn(component.dateFns, 'isValid').and.returnValues(true);
    spyOn(component.dateFns, 'toDate').and.callThrough();

    const result = component.getDateFormatter(false).parser(date);

    expect(result).toEqual(date);
  });

  it('should return empty string if date is not valid while parsing it', () => {
    const component = TestBed.inject(EstimateGridColumnDefinition);

    const date = 'invalid date';
    spyOn(component.dateFns, 'parse').and.returnValues(date);
    spyOn(component.dateFns, 'isValid').and.returnValues(false);
    spyOn(component.dateFns, 'toDate').and.callThrough();

    const result = component.getDateFormatter(false).parser(date);

    expect(result).toEqual('');
  });

  const cases = [
    {
      propertyName: 'name',
      expected: {
        dataField: 'name',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowSearch: true,
        allowFiltering: false,
        width: 400,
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
        width: 400,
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
        width: 200,
      },
    },
    {
      propertyName: 'submitByDate',
      expected: {
        dataField: 'dueDate',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowFiltering: false,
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
      },
    },
    {
      propertyName: 'createdDate',
      expected: {
        dataField: 'createdDate',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowFiltering: false,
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
      },
    },
    {
      propertyName: 'lastUpdatedDate',
      expected: {
        dataField: 'modifiedDate',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowFiltering: false,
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
