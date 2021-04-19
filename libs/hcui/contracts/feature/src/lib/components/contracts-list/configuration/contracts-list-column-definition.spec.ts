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
        },
      },
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
        },
      },
      {
        propertyName: 'description',
        expected: {
          dataField: 'description',
        },
      },
      {
        propertyName: 'creationDate',
        expected: {
          dataField: 'creationDate',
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

        const definitions = TestBed.inject(ContractsListColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
