import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ContractsListColumnDefinition } from './contracts-list-column-definition';

describe('ContractsListColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        ContractsListColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('configure contract list columns', () => {
    const cases = [
      {
        propertyName: 'id',
        expected: {
          dataField: 'id',
          width: '15%',
        },
      },
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          width: '15%',
        },
      },
      {
        propertyName: 'description',
        expected: {
          dataField: 'description',
          width: '40%',
        },
      },
      {
        propertyName: 'creationDate',
        expected: {
          dataField: 'creationDate',
          width: '15%',
          sortIndex: 0,
          sortOrder: 'desc',
        },
      },
      {
        propertyName: 'status',
        expected: {
          dataField: 'status',
          width: '15%',
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(ContractsListColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
