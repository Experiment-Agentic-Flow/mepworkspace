import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { CustomItemGridColumnDefinition } from './custom-item-grid-column-definition';

describe('CustomItemGridColumnDefinition', () => {
  beforeEach(() => {
    const translocoService = {};

    TestBed.configureTestingModule({
      providers: [CustomItemGridColumnDefinition, { provide: TranslocoService, useFactory: () => translocoService }],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'catalogNumber',
        expected: { dataField: 'catalogNumber', alignment: 'left', cssClass: 'read-only-cell' }
      },
      {
        propertyName: 'itemDescription',
        expected: { dataField: 'itemDescription', alignment: 'left', cssClass: 'read-only-cell' }
      },
      { propertyName: 'material', expected: { dataField: 'material', alignment: 'left', cssClass: 'read-only-cell' } },
      { propertyName: 'itemType', expected: { dataField: 'itemType', alignment: 'left', cssClass: 'read-only-cell' } },
      { propertyName: 'size', expected: { dataField: 'sizeString', alignment: 'left', cssClass: 'read-only-cell' } },
      { propertyName: 'manufacturer', expected: { dataField: 'manufacturer', alignment: 'left', cssClass: 'read-only-cell' } },
      { propertyName: 'price', expected: { dataField: 'unitPrice', alignment: 'right', cssClass: 'read-only-cell' } },
      { propertyName: 'labor', expected: { dataField: 'labor', alignment: 'right', cssClass: 'read-only-cell' } },
      { propertyName: 'priceLaborUnit', expected: { dataField: 'priceLaborUnit', alignment: 'right', cssClass: 'read-only-cell' } }
    ];
    cases.forEach(testData => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(CustomItemGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
