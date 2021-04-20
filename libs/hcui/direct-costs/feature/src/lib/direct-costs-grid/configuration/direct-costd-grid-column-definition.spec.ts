import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';

import { DirectCostsGridColumnDefinition } from './direct-costs-grid-column-definition';

describe('DirectCostsGridColumnDefinition', () => {
  beforeEach(() => {
    const translocoService = {};
    TestBed.configureTestingModule({
      providers: [DirectCostsGridColumnDefinition, { provide: TranslocoService, useFactory: () => translocoService }],
    });
  });

  describe('configure Direct Costs columns', () => {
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
