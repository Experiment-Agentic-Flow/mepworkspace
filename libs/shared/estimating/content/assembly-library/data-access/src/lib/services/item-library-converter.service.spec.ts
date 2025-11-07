import { TestBed } from '@angular/core/testing';
import { ItemLibraryConverterService } from './item-library-converter.service';
import {
  CalculationBaseType,
  ItemSourceType,
  MeasureType,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';

describe('ItemLibraryConverterService ', () => {
  let itemLibraryItem;
  beforeEach(() => {
    itemLibraryItem = {
      data: [
        {
          id: '1234',
          description: 'Test Item',
          itemProps: {
            measureType: 'Count',
            size: '1 * 3 * 4',
            unitPrice: 10,
            laborHours: 2,
            catalogNumber: 'cat_5678',
            manufacturer: 'Test Manufacturer',
            material: 'Test Material',
            priceQuantity: 5,
            laborQuantity: 10,
          },
        },
      ],
    };

    TestBed.configureTestingModule({
      providers: [ItemLibraryConverterService],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ItemLibraryConverterService);
    expect(subject).toBeTruthy();
  });

  describe('convert', () => {
    it(`should convert an item library item to a AssemblyItemUi item`, () => {
      const expectedResult = {
        sourceId: '1234',
        source: ItemSourceType.ContentListManager,
        calculationBase: CalculationBaseType.Count,
        measureType: MeasureType.Count,
        quantity: 1,
        frequency: 1,
        itemDescription: 'Test Item',
        size: '1 * 3 * 4',
        price: 10,
        labor: 2,
        priceUnit: 5,
        laborUnit: 10,
        catalogNumber: 'cat_5678',
        manufacturerName: 'Test Manufacturer',
        installationType: null,
        color: null,
        material: 'Test Material',
        finish: null,
        isQuotedItem: false,
      };

      const subject = TestBed.inject(ItemLibraryConverterService);

      const result = subject.convert(itemLibraryItem);

      expect(result).toEqual(expect.objectContaining(expectedResult));
    });

    it(`should use the laborQuantity for priceUnit if pricequantity is null`, () => {
      const updatedItem = {
        ...itemLibraryItem,
        data: [
          {
            ...itemLibraryItem.data[0],
            itemProps: {
              ...itemLibraryItem.data[0].itemProps,
              priceQuantity: null,
            },
          },
        ],
      };
      const expectedResult = {
        sourceId: '1234',
        source: ItemSourceType.ContentListManager,
        calculationBase: CalculationBaseType.Count,
        measureType: MeasureType.Count,
        quantity: 1,
        frequency: 1,
        itemDescription: 'Test Item',
        size: '1 * 3 * 4',
        price: 10,
        labor: 2,
        priceUnit: 10,
        laborUnit: 10,
        catalogNumber: 'cat_5678',
        manufacturerName: 'Test Manufacturer',
        installationType: null,
        color: null,
        material: 'Test Material',
        finish: null,
        isQuotedItem: false,
      };

      const subject = TestBed.inject(ItemLibraryConverterService);

      const result = subject.convert(updatedItem);

      expect(result).toEqual(expect.objectContaining(expectedResult));
    });

    it(`should set priceUnit to 1 if both laborQuanitiy and priceQuantity are null`, () => {
      const updatedItem = {
        ...itemLibraryItem,
        data: [
          {
            ...itemLibraryItem.data[0],
            itemProps: {
              ...itemLibraryItem.data[0].itemProps,
              priceQuantity: null,
              laborQuantity: null,
            },
          },
        ],
      };
      const expectedResult = {
        sourceId: '1234',
        source: ItemSourceType.ContentListManager,
        calculationBase: CalculationBaseType.Count,
        measureType: MeasureType.Count,
        quantity: 1,
        frequency: 1,
        itemDescription: 'Test Item',
        size: '1 * 3 * 4',
        price: 10,
        labor: 2,
        priceUnit: 1,
        laborUnit: 1,
        catalogNumber: 'cat_5678',
        manufacturerName: 'Test Manufacturer',
        installationType: null,
        color: null,
        material: 'Test Material',
        finish: null,
        isQuotedItem: false,
      };

      const subject = TestBed.inject(ItemLibraryConverterService);

      const result = subject.convert(updatedItem);

      expect(result).toEqual(expect.objectContaining(expectedResult));
    });

    it(`should use the priceQuantity for laborUnit if laborQuantity is null`, () => {
      const updatedItem = {
        ...itemLibraryItem,
        data: [
          {
            ...itemLibraryItem.data[0],
            itemProps: {
              ...itemLibraryItem.data[0].itemProps,
              laborQuantity: null,
            },
          },
        ],
      };
      const expectedResult = {
        sourceId: '1234',
        source: ItemSourceType.ContentListManager,
        calculationBase: CalculationBaseType.Count,
        measureType: MeasureType.Count,
        quantity: 1,
        frequency: 1,
        itemDescription: 'Test Item',
        size: '1 * 3 * 4',
        price: 10,
        labor: 2,
        priceUnit: 5,
        laborUnit: 5,
        catalogNumber: 'cat_5678',
        manufacturerName: 'Test Manufacturer',
        installationType: null,
        color: null,
        material: 'Test Material',
        finish: null,
        isQuotedItem: false,
      };

      const subject = TestBed.inject(ItemLibraryConverterService);

      const result = subject.convert(updatedItem);

      expect(result).toEqual(expect.objectContaining(expectedResult));
    });

    it(`should set laborUnit to 1 if both laborQuanitiy and priceQuantity are null`, () => {
      const updatedItem = {
        ...itemLibraryItem,
        data: [
          {
            ...itemLibraryItem.data[0],
            itemProps: {
              ...itemLibraryItem.data[0].itemProps,
              priceQuantity: null,
              laborQuantity: null,
            },
          },
        ],
      };
      const expectedResult = {
        sourceId: '1234',
        source: ItemSourceType.ContentListManager,
        calculationBase: CalculationBaseType.Count,
        measureType: MeasureType.Count,
        quantity: 1,
        frequency: 1,
        itemDescription: 'Test Item',
        size: '1 * 3 * 4',
        price: 10,
        labor: 2,
        priceUnit: 1,
        laborUnit: 1,
        catalogNumber: 'cat_5678',
        manufacturerName: 'Test Manufacturer',
        installationType: null,
        color: null,
        material: 'Test Material',
        finish: null,
        isQuotedItem: false,
      };

      const subject = TestBed.inject(ItemLibraryConverterService);

      const result = subject.convert(updatedItem);

      expect(result).toEqual(expect.objectContaining(expectedResult));
    });

    it(`should set calculation base type and measuretype to to length if the measuretype is length`, () => {
      const updatedItem = {
        ...itemLibraryItem,
        data: [
          {
            ...itemLibraryItem.data[0],
            itemProps: {
              ...itemLibraryItem.data[0].itemProps,
              priceQuantity: null,
              laborQuantity: null,
              measureType: 'Length',
            },
          },
        ],
      };
      const expectedResult = {
        sourceId: '1234',
        source: ItemSourceType.ContentListManager,
        calculationBase: CalculationBaseType.Length,
        measureType: MeasureType.Length,
        quantity: 1,
        frequency: 1,
        itemDescription: 'Test Item',
        size: '1 * 3 * 4',
        price: 10,
        labor: 2,
        priceUnit: 1,
        laborUnit: 1,
        catalogNumber: 'cat_5678',
        manufacturerName: 'Test Manufacturer',
        installationType: null,
        color: null,
        material: 'Test Material',
        finish: null,
        isQuotedItem: false,
      };

      const subject = TestBed.inject(ItemLibraryConverterService);

      const result = subject.convert(updatedItem);

      expect(result).toEqual(expect.objectContaining(expectedResult));
    });

    it(`should set the price to 0 if there is no unit price`, () => {
      const updatedItem = {
        ...itemLibraryItem,
        data: [
          {
            ...itemLibraryItem.data[0],
            itemProps: {
              ...itemLibraryItem.data[0].itemProps,
              priceQuantity: null,
              laborQuantity: null,
              measureType: 'Length',
              unitPrice: null,
            },
          },
        ],
      };
      const expectedResult = {
        sourceId: '1234',
        source: ItemSourceType.ContentListManager,
        calculationBase: CalculationBaseType.Length,
        measureType: MeasureType.Length,
        quantity: 1,
        frequency: 1,
        itemDescription: 'Test Item',
        size: '1 * 3 * 4',
        price: 0,
        labor: 2,
        priceUnit: 1,
        laborUnit: 1,
        catalogNumber: 'cat_5678',
        manufacturerName: 'Test Manufacturer',
        installationType: null,
        color: null,
        material: 'Test Material',
        finish: null,
        isQuotedItem: false,
      };

      const subject = TestBed.inject(ItemLibraryConverterService);

      const result = subject.convert(updatedItem);

      expect(result).toEqual(expect.objectContaining(expectedResult));
    });

    it(`should set the labor to 0 if there is no labor hours set`, () => {
      const updatedItem = {
        ...itemLibraryItem,
        data: [
          {
            ...itemLibraryItem.data[0],
            itemProps: {
              ...itemLibraryItem.data[0].itemProps,
              priceQuantity: null,
              laborQuantity: null,
              measureType: 'Length',
              unitPrice: null,
              laborHours: null,
            },
          },
        ],
      };
      const expectedResult = {
        sourceId: '1234',
        source: ItemSourceType.ContentListManager,
        calculationBase: CalculationBaseType.Length,
        measureType: MeasureType.Length,
        quantity: 1,
        frequency: 1,
        itemDescription: 'Test Item',
        size: '1 * 3 * 4',
        price: 0,
        labor: 0,
        priceUnit: 1,
        laborUnit: 1,
        catalogNumber: 'cat_5678',
        manufacturerName: 'Test Manufacturer',
        installationType: null,
        color: null,
        material: 'Test Material',
        finish: null,
        isQuotedItem: false,
      };

      const subject = TestBed.inject(ItemLibraryConverterService);

      const result = subject.convert(updatedItem);

      expect(result).toEqual(expect.objectContaining(expectedResult));
    });
  });
});
