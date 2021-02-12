import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CustomItemGridColumnDefinition } from './custom-item-grid-column-definition';

describe('CustomItemGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [CustomItemGridColumnDefinition]
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'catalogNumber',
        expected: { dataField: 'catalogNumber', alignment: 'left' }
      },
      {
        propertyName: 'itemDescription',
        expected: { dataField: 'itemDescription', alignment: 'left' }
      },
      { propertyName: 'material', expected: { dataField: 'material', alignment: 'left' } },
      { propertyName: 'itemType', expected: { dataField: 'itemType', alignment: 'left' } },
      { propertyName: 'size', expected: { dataField: 'sizeString', alignment: 'left' } },
      { propertyName: 'manufacturer', expected: { dataField: 'manufacturer', alignment: 'left' } },
      { propertyName: 'price', expected: { dataField: 'unitPrice', alignment: 'right' } },
      { propertyName: 'labor', expected: { dataField: 'labor', alignment: 'right' } },
      { propertyName: 'priceLaborUnit', expected: { dataField: 'priceLaborUnit', alignment: 'right' } },
      { propertyName: 'quantityIs', expected: { dataField: 'quantity', alignment: 'left' } }
    ];
    cases.forEach(testData => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const definitions = TestBed.inject(CustomItemGridColumnDefinition);

        expect(definitions[testData.propertyName].dataField).toEqual(testData.expected.dataField);
        expect(definitions[testData.propertyName].caption).toBeDefined();
        expect(definitions[testData.propertyName].alignment).toEqual(testData.expected.alignment);
      });
    });
  });
});
