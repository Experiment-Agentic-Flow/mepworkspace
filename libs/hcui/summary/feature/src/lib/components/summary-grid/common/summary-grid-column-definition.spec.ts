import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { SummaryGridColumnDefinition } from './summary-grid-column-definition';

describe('SummaryGridColumnDefinition', () => {
  beforeEach(() => {
    const translocoService = {};
    TestBed.configureTestingModule({
      providers: [SummaryGridColumnDefinition, { provide: TranslocoService, useFactory: () => translocoService }]
    });
  });

  describe('configure summary columns', () => {
    const cases = [
      { propertyName: 'itemType', expected: { dataField: 'itemType', alignment: 'left' } },
      {
        propertyName: 'catalogNumber',
        expected: { dataField: 'catalogueNumber', alignment: 'left' }
      },
      {
        propertyName: 'itemDescription',
        expected: { dataField: 'itemDescription', alignment: 'left' }
      },
      { propertyName: 'size', expected: { dataField: 'size', alignment: 'left' } },
      { propertyName: 'manufacturer', expected: { dataField: 'manufacturer', alignment: 'left' } },
      { propertyName: 'vendor', expected: { dataField: 'vendor', alignment: 'left' } },
      { propertyName: 'quantity', expected: { dataField: 'quantity', alignment: 'right' } },
      { propertyName: 'price', expected: { dataField: 'price', alignment: 'right' } },
      {
        propertyName: 'discountMultiplier',
        expected: { dataField: 'discountMultiplier', alignment: 'right' }
      },
      { propertyName: 'netPrice', expected: { dataField: 'netPrice', alignment: 'right' } },
      { propertyName: 'labor', expected: { dataField: 'laborHours', alignment: 'right' } },
      { propertyName: 'pricePerUnit', expected: { dataField: 'pricePerUnit', alignment: 'right' } },
      { propertyName: 'totalPrice', expected: { dataField: 'totalPrice', alignment: 'right' } },
      { propertyName: 'totalLabor', expected: { dataField: 'totalLabor', alignment: 'right' } }
    ];
    cases.forEach(testData => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(SummaryGridColumnDefinition);

        expect(definitions[testData.propertyName].dataField).toEqual(testData.expected.dataField);
        expect(definitions[testData.propertyName].caption).toBeDefined();
        expect(definitions[testData.propertyName].alignment).toEqual(testData.expected.alignment);
      });
    });
  });
});
