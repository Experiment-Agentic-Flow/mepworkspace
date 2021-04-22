import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { DirectCostsGridColumnDefinition } from './direct-costs-grid-column-definition';

describe('DirectCostsGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [DirectCostsGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
    });
  });

  describe('configure Direct Costs columns', () => {
    it('should format date', () => {
      const component = TestBed.inject(DirectCostsGridColumnDefinition);

      const expectedDate = '09/24/2020';
      const date = new Date(2020, 8, 24);

      const result = component.dateFormatter.formatter(date);
      expect(result).toEqual(expectedDate);
    });

    it('should return date if date is valid while parsing it', () => {
      const component = TestBed.inject(DirectCostsGridColumnDefinition);

      const date = new Date(2020, 8, 24);
      spyOn(component.dateFns, 'parse').and.returnValues(date);
      spyOn(component.dateFns, 'isValid').and.returnValues(true);
      spyOn(component.dateFns, 'toDate').and.callThrough();

      const result = component.dateFormatter.parser(date);

      expect(result).toEqual(date);
    });

    it('should return empty string if date is not valid while parsing it', () => {
      const component = TestBed.inject(DirectCostsGridColumnDefinition);

      const date = 'invalid date';
      spyOn(component.dateFns, 'parse').and.returnValues(date);
      spyOn(component.dateFns, 'isValid').and.returnValues(false);
      spyOn(component.dateFns, 'toDate').and.callThrough();

      const result = component.dateFormatter.parser(date);

      expect(result).toEqual('');
    });

    const cases = [
      {
        propertyName: 'category',
        expected: {
          dataField: 'category',
          cssClass: 'read-only-cell',
          allowSorting: false,
          allowFiltering: false,
        },
      },
      {
        propertyName: 'description',
        expected: {
          dataField: 'description',
          width: 300,
          cssClass: 'read-only-cell',
          allowSorting: false,
          allowFiltering: false,
        },
      },
      {
        propertyName: 'status',
        expected: {
          dataField: 'status',
          width: 300,
          cssClass: 'read-only-cell',
          allowSorting: false,
          allowFiltering: false,
        },
      },
      {
        propertyName: 'creationDate',
        expected: {
          dataField: 'creationDate',
          width: 300,
          cssClass: 'read-only-cell',
          allowSorting: false,
          allowFiltering: false,
        },
      },
      {
        propertyName: 'approvedDate',
        expected: {
          dataField: 'approvedDate',
          width: 300,
          cssClass: 'read-only-cell',
          allowSorting: false,
          allowFiltering: false,
        },
      },
      {
        propertyName: 'total',
        expected: {
          dataField: 'total',
          alignment: 'right',
          headerCellTemplate: 'currencyHeaderCell',
          width: 300,
          cssClass: 'read-only-cell',
          allowSorting: false,
          allowFiltering: false,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(DirectCostsGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
