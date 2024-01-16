import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { TestBed } from '@angular/core/testing';
import { ProjectDistributorsGridColumnDefinition } from './project-distributors-grid-column-definition';

describe('ProjectDistributorsGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ProjectDistributorsGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('configure project distributors grid columns', () => {
    const cases = [
      {
        propertyName: 'distributorName',
        expected: {
          allowResizing: false,
          dataField: 'distributor.name',
          sortOrder: 'asc',
        },
      },
      {
        propertyName: 'accountId',
        expected: {
          allowResizing: false,
          dataField: 'distributor.id',
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(ProjectDistributorsGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
