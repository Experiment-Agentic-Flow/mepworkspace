import { TestBed } from '@angular/core/testing';
import {
  TRANSLOCO_CONFIG,
  TRANSLOCO_SCOPE,
  TranslocoTestingModule,
  ProviderScope,
  TranslocoService,
} from '@ngneat/transloco';
import { ColumnFactory } from './column.factory';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';

describe('ColumnFactory', () => {
  beforeEach(() => {
    const scopes = [];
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
        ColumnFactory,
        { provide: TRANSLOCO_SCOPE, useFactory: () => scopes },
      ],
    });
  });

  describe('getColumns', () => {
    const cases = [
      {
        propertyName: 'productName',
        expected: {
          dataField: 'productName',
        },
      },
      {
        propertyName: 'class',
        expected: {
          dataField: 'class',
        },
      },
      {
        propertyName: 'type',
        expected: {
          dataField: 'type',
        },
      },
      {
        propertyName: 'manufactureName',
        expected: {
          dataField: 'manufactureName',
        },
      },
      {
        propertyName: 'description',
        expected: {
          dataField: 'description',
        },
      },
      {
        propertyName: 'componentGroup',
        expected: {
          dataField: 'componentGroup',
        },
      },
      {
        propertyName: 'continentCode',
        expected: {
          dataField: 'continentCode',
        },
      },
      {
        propertyName: 'countryCode',
        expected: {
          dataField: 'countryCode',
        },
      },
      {
        propertyName: 'tradeDiscipline',
        expected: {
          dataField: 'tradeDiscipline',
        },
      }
    ];

    cases.forEach((testData) => {
      it(`should provide for the column: ${testData.propertyName}`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => 'caption' as any;
        let columns: MEPColumnOptions[];
        const definitions = TestBed.inject(ColumnFactory);
        definitions.getColumns().subscribe((result) => (columns = result));
        const dataField = columns.find((c) => c.dataField === testData.propertyName).dataField;
        expect(dataField).toEqual(testData.expected.dataField);
      });
    });
  });
});
