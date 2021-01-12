import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { ContractsGridColumnDefinition } from './contracts-grid-column-definition';

describe('ContractsGridColumnDefinition', () => {
  beforeEach(() => {
    const translocoService = {};
    TestBed.configureTestingModule({
      providers: [ContractsGridColumnDefinition, { provide: TranslocoService, useFactory: () => translocoService }]
    });
  });

  describe('configure contracts columns', () => {
    const cases = [
      {
        propertyName: 'id',
        expected: {
          dataField: 'id',
          allowSorting: false
        }
      },
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          allowSorting: false
        }
      },
      {
        propertyName: 'description',
        expected: {
          dataField: 'description',
          allowSorting: false
        }
      },
      {
        propertyName: 'creationDate',
        expected: {
          dataField: 'creationDate',
          allowSorting: true
        }
      },
      {
        propertyName: 'status',
        expected: {
          dataField: 'status',
          allowSorting: false
        }
      }
    ];
    cases.forEach(testData => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(ContractsGridColumnDefinition);

        Object.keys(testData.expected).forEach(key => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
