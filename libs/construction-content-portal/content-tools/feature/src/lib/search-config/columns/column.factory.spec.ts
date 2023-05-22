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
      imports: [TranslocoTestingModule],
      providers: [
        ColumnFactory,
        { provide: TRANSLOCO_SCOPE, useFactory: () => scopes },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('getColumns', () => {
    const cases = [
      {
        propertyName: 'catalogNumber',
        expected: {
          dataField: 'catalogNumber',
        },
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
        },
      },
      {
        propertyName: 'size',
        expected: {
          dataField: 'size',
        },
      },
      {
        propertyName: 'itemType',
        expected: {
          dataField: 'itemType',
        },
      },
      {
        propertyName: 'manufacturer',
        expected: {
          dataField: 'manufacturer',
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
