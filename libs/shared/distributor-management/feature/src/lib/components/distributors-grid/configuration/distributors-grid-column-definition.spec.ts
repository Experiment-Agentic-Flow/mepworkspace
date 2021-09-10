import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DistributorsGridColumnDefinition } from './distributors-grid-column-definition';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('DistributorsGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        DistributorsGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('configure distributors grid columns', () => {
    const cases = [
      {
        propertyName: 'distributorId',
        expected: {
          dataField: 'distributorId',
          sortOrder: 'asc',
          allowSorting: true,
        },
      },
      {
        propertyName: 'distributorName',
        expected: {
          dataField: 'distributorName',
        },
      },
      {
        propertyName: 'distributorAddress',
        expected: {
          dataField: 'distributorAddress',
        },
      },
      {
        propertyName: 'statusChangeDate',
        expected: {
          dataField: 'statusChangeDate',
        },
      },
      {
        propertyName: 'status',
        expected: {
          dataField: 'status',
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(DistributorsGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
