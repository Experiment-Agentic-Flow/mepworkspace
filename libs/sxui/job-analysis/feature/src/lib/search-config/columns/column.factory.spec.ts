import { TestBed } from '@angular/core/testing';
import {
  TRANSLOCO_CONFIG,
  TRANSLOCO_SCOPE,
  TranslocoTestingModule,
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
        propertyName: 'resUpc',
        expected: {
          dataField: 'resUpc',
        },
      },
      {
        propertyName: 'resManufacturer',
        expected: {
          dataField: 'resManufacturer',
        },
      },
      {
        propertyName: 'resManufacturerCatalogCode',
        expected: {
          dataField: 'resManufacturerCatalogCode',
        },
      },
      {
        propertyName: 'description',
        expected: {
          dataField: 'description',
        },
      },
      {
        propertyName: 'size',
        expected: {
          dataField: 'size',
        },
      },
      {
        propertyName: 'price',
        expected: {
          dataField: 'price',
        },
      },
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
