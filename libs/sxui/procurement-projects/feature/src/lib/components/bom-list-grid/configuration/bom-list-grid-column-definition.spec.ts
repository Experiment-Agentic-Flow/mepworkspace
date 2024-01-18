import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { TestBed } from '@angular/core/testing';
import { BomListGridColumnDefinition } from './bom-list-grid-column-definition';

describe('BomListGridColumnDefinition', () => {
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
        BomListGridColumnDefinition,
      ],
    });
  });

  describe('configure BOM list grid columns', () => {
    const cases = [
      {
        propertyName: 'bomName',
        expected: {
          allowResizing: false,
          dataField: 'name',
          sortOrder: 'asc',
          cssClass: 'read-only-cell',
          minWidth: 100,
        },
      },
      {
        propertyName: 'bomDescription',
        expected: {
          allowResizing: false,
          dataField: 'description',
          cssClass: 'read-only-cell',
          minWidth: 200,
        },
      },
      {
        propertyName: 'applicationName',
        expected: {
          allowResizing: false,
          dataField: 'applicationName',
          cssClass: 'read-only-cell',
        },
      },
      {
        propertyName: 'createDate',
        expected: {
          allowResizing: false,
          dataField: 'createdDate',
          cssClass: 'read-only-cell',
          dataType: 'date',
        },
      },
      {
        propertyName: 'createdBy',
        expected: {
          allowResizing: false,
          dataField: 'createdByName',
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
