import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { TakeoffGridColumnDefinition } from './takeoff-grid-column-definition';

describe('TakeoffGridColumnDefinition', () => {
  beforeEach(() => {
    const translocoService = {};
    TestBed.configureTestingModule({
      providers: [TakeoffGridColumnDefinition, { provide: TranslocoService, useFactory: () => translocoService }]
    });
  });

  describe('configure takeoff columns', () => {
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
      { propertyName: 'size', expected: { dataField: 'size', alignment: 'left' } },
      { propertyName: 'manufacturer', expected: { dataField: 'manufacturer', alignment: 'left' } },
      { propertyName: 'price', expected: { dataField: 'price', alignment: 'right' } },
      { propertyName: 'labor', expected: { dataField: 'laborHours', alignment: 'right' } },
      { propertyName: 'pricePerUnit', expected: { dataField: 'pricePerUnit', alignment: 'right' } },
      { propertyName: 'quantityIs', expected: { dataField: 'quantityIs', alignment: 'left' } },
    ];
    cases.forEach(testData => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(TakeoffGridColumnDefinition);

        expect(definitions[testData.propertyName].dataField).toEqual(testData.expected.dataField);
        expect(definitions[testData.propertyName].caption).toBeDefined();
        expect(definitions[testData.propertyName].alignment).toEqual(testData.expected.alignment);
      });
    });
  });
});
