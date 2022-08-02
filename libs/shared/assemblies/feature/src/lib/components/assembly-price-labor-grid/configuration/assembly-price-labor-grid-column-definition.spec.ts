import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { AssemblyPriceLaborGridColumnDefinition } from './assembly-price-labor-grid-column-definition';

describe('AssemblyPriceLaborGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        AssemblyPriceLaborGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(AssemblyPriceLaborGridColumnDefinition);

    expect(service).toBeTruthy();
  });

  [
    {
      propertyName: 'price',
      expected: {
        alignment: 'right',
        dataField: 'price',
        caption: 'caption',
        cssClass: 'read-only-cell',
        allowResizing: false,
        allowSorting: false,
        allowReordering: false,
        cellTemplate: 'precisionTwoCell',
        width: '50%',
      },
    },
    {
      propertyName: 'labor',
      expected: {
        alignment: 'right',
        dataField: 'labor',
        caption: 'caption',
        cssClass: 'read-only-cell',
        allowResizing: false,
        allowSorting: false,
        allowReordering: false,
        cellTemplate: 'precisionTwoCell',
        width: '50%',
      },
    },
  ].forEach((testData) => {
    it(`should provide the ${testData.propertyName} column`, () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => 'caption' as any;

      const definitions = TestBed.inject(AssemblyPriceLaborGridColumnDefinition);

      Object.keys(testData.expected).forEach((key) => {
        expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
      });
    });
  });
});
