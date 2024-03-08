import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentPropertyMapper } from './component-property-mapper';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

describe('ComponentPropertyMapper', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ComponentPropertyMapper],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ComponentPropertyMapper);
    expect(subject).toBeTruthy();
  });

  describe('mapItemLibraryItemToComponent', () => {
    it('should map the properties from the item library item', () => {
      const subject = TestBed.inject(ComponentPropertyMapper);
      const item = {
        description: 'description',
        id: 'item-id',
        listId: 'list-id',
        source: 'source',
        sourceName: 'source-name',
        sourceIdentifier: 'source-identifier',
        itemProps: {
          catalogNumber: 'catalog-number',
          manufacturer: 'manufacturer',
          material: 'material',
          sizeString: 'size',
          quantityIs: '0',
          pricePer: 100,
          priceQuantity: 100,
          laborQuantity: 100,
          labor: 10,
          price: 50,
          itemType: 'item-type',
        },
      };
      const result = subject.mapLibraryItemToComponent(item);

      expect(result).toEqual({
        catalogNumber: item.itemProps.catalogNumber,
        description: item.description,
        itemId: item.id,
        itemType: item.itemProps.itemType,
        manufacturerName: item.itemProps.manufacturer,
        material: item.itemProps.material,
        measureType: ItemMeasureType.Count,
        labor: {
          laborHours: item.itemProps.labor,
          laborQuantity: item.itemProps.laborQuantity,
        },
        pricing: {
          unitPrice: item.itemProps.price,
          priceQuantity: item.itemProps.priceQuantity,
        },
        size: item.itemProps.sizeString,
      });
    });

    it('should map the properties from the item library item with some default values', () => {
      const subject = TestBed.inject(ComponentPropertyMapper);
      const item = {
        description: 'description',
        id: 'item-id',
        listId: 'list-id',
        source: 'source',
        sourceName: 'source-name',
        sourceIdentifier: 'source-identifier',
        itemProps: {
          catalogNumber: 'catalog-number',
          manufacturer: 'manufacturer',
          material: 'material',
          sizeString: 'size',
          quantityIs: undefined,
          pricePer: 100,
          priceQuantity: 100,
          laborQuantity: 100,
          labor: undefined,
          price: 50,
          itemType: 'item-type',
        },
      };
      const result = subject.mapLibraryItemToComponent(item);

      expect(result).toEqual({
        catalogNumber: item.itemProps.catalogNumber,
        description: item.description,
        itemId: item.id,
        itemType: item.itemProps.itemType,
        manufacturerName: item.itemProps.manufacturer,
        material: item.itemProps.material,
        measureType: ItemMeasureType.Length,
        labor: {
          laborHours: 0,
          laborQuantity: item.itemProps.laborQuantity,
        },
        pricing: {
          unitPrice: item.itemProps.price,
          priceQuantity: item.itemProps.priceQuantity,
        },
        size: item.itemProps.sizeString,
      });
    });

    [null, undefined].forEach((testValue) => {
      it(`should not map any properties when the item specified is ${testValue}`, () => {
        const subject = TestBed.inject(ComponentPropertyMapper);
        const result = subject.mapLibraryItemToComponent(testValue);

        expect(result).toEqual(null);
      });
    });
  });
});
