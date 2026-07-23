import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ItemLibraryComponentPropertyMapper } from './item-library-component-property-mapper';
// Using a string enum value to avoid import issues during testing
enum ItemMeasureType {
  Count = 'count',
}

describe('ItemLibraryComponentPropertyMapper', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting(), ItemLibraryComponentPropertyMapper],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ItemLibraryComponentPropertyMapper);
    expect(subject).toBeTruthy();
  });

  describe('mapItemLibraryItemToComponent', () => {
    it('should map the properties from the item library item', () => {
      const subject = TestBed.inject(ItemLibraryComponentPropertyMapper);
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
          size: 'size',
          measureType: 'count',
          priceQuantity: 100,
          laborQuantity: 100,
          laborHours: 10,
          unitPrice: 50,
          itemType: 'item-type',
          upc: '12345',
          tsi: '67890',
        },
      };
      const result = subject.mapLibraryItemToComponent(item, item.itemProps.laborHours);

      expect(result).toEqual({
        catalogNumber: item.itemProps.catalogNumber,
        description: item.description,
        itemId: item.id,
        itemType: item.itemProps.itemType,
        manufacturerName: item.itemProps.manufacturer,
        material: item.itemProps.material,
        measureType: ItemMeasureType.Count,
        labor: {
          laborHours: item.itemProps.laborHours,
          laborQuantity: item.itemProps.laborQuantity,
        },
        pricing: {
          unitPrice: item.itemProps.unitPrice,
          priceQuantity: item.itemProps.priceQuantity,
        },
        size: item.itemProps.size,
        upc: item.itemProps.upc,
        tsi: item.itemProps.tsi,
        color: undefined,
        finish: undefined,
        installationType: undefined,
      });
    });

    [null, undefined].forEach((testValue) => {
      it(`should not map any properties when the item specified is ${testValue}`, () => {
        const subject = TestBed.inject(ItemLibraryComponentPropertyMapper);
        const result = subject.mapLibraryItemToComponent(testValue, 0);

        expect(result).toEqual(null);
      });
    });
  });
});
