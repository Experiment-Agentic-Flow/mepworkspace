import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { TestBed } from '@angular/core/testing';
import { BomListGridColumnDefinition } from './bom-list-grid-column-definition';

describe('BomListGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        BomListGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('configure bom list grid columns', () => {
    const cases = [
      {
        propertyName: 'bomName',
        expected: {
          allowResizing: false,
          dataField: 'bomName',
          sortOrder: 'asc',
          cssClass: 'read-only-cell',
          minWidth: 100,
        },
      },
      {
        propertyName: 'bomDescription',
        expected: {
          allowResizing: false,
          dataField: 'bomDescription',
          cssClass: 'read-only-cell',
          minWidth: 200,
        },
      },
      {
        propertyName: 'sourceType',
        expected: {
          allowResizing: false,
          dataField: 'sourceType',
          cssClass: 'read-only-cell',
        },
      },
      {
        propertyName: 'createDate',
        expected: {
          allowResizing: false,
          dataField: 'createDate',
          cssClass: 'read-only-cell',
          dataType: 'date',
        },
      },
      {
        propertyName: 'createdBy',
        expected: {
          allowResizing: false,
          dataField: 'createdBy',
          cssClass: 'read-only-cell',
        },
      },
      {
        propertyName: 'lastUpdatedDate',
        expected: {
          allowResizing: false,
          dataField: 'lastUpdatedDate',
          cssClass: 'read-only-cell',
          dataType: 'date',
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(BomListGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
