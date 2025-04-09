import { TestBed } from '@angular/core/testing';
import { CalculationBaseType, ItemSourceType, MeasureType } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { TopazAssemblyItemConverterService } from './topaz-assembly-item-converter.service';

describe('TopazAssemblyItemConverterService  ', () => {
  let itemLibraryItem;
  beforeEach(() => {
    itemLibraryItem = {
      itemId: '1234',
      assemblyItemCalculationBase: 'Count',
      measureType: 'Count',
      quantity: 7,
      assemblyItemFrequency: 3,
      itemDescription: 'Test Item',
      size: '1 * 3 * 4',
      unitPrice: 10,
      laborHours: 2,
      priceQuantity: 5,
      laborQuantity: 10,
      catalogNumber: 'cat_5678',
      manufacturerName: 'Test Manufacturer',
      installationType: 'test type',
      color: 'blue',
      materialName: 'Test Material',
      finish: 'polished',
    };

    TestBed.configureTestingModule({
      providers: [
        TopazAssemblyItemConverterService,
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TopazAssemblyItemConverterService );
    expect(subject).toBeTruthy();
  });

  describe('convert', () => {
    it(`should convert an Assemblies item to a AssemblyItemUi item`, () => {
      const expectedResult = {
        sourceId: '1234',
        source: ItemSourceType.Topaz,
        calculationBase: CalculationBaseType.Count, 
        measureType: MeasureType.Count,
        quantity: 7,
        frequency: 3,
        itemDescription: 'Test Item',
        size: '1 * 3 * 4',
        price: 2.000,
        labor: 0.200,
        priceUnit: 5,
        laborUnit: 10,
        catalogNumber: 'cat_5678',
        manufacturerName: 'Test Manufacturer',
        installationType: 'test type',
        color: 'blue',
        material: 'Test Material',
        finish: 'polished',
        isQuotedItem: false,
      }
  
      const subject = TestBed.inject(TopazAssemblyItemConverterService );

      const result = subject.convert(itemLibraryItem);

      expect(result).toEqual(expect.objectContaining(expectedResult));
    });

    it(`should use the laborQuantity for priceUnit if pricequantity is null`, () => {
      const updatedItem = {
        ...itemLibraryItem,
        priceQuantity: null,
      };
      const expectedResult = {
        sourceId: '1234',
        source: ItemSourceType.Topaz,
        calculationBase: CalculationBaseType.Count, 
        measureType: MeasureType.Count,
        quantity: 7,
        frequency: 3,
        itemDescription: 'Test Item',
        size: '1 * 3 * 4',
        price: 1,
        labor: 0.200,
        priceUnit: 10,
        laborUnit: 10,
        catalogNumber: 'cat_5678',
        manufacturerName: 'Test Manufacturer',
        installationType: 'test type',
        color: 'blue',
        material: 'Test Material',
        finish: 'polished',
        isQuotedItem: false,
      }
  
      const subject = TestBed.inject(TopazAssemblyItemConverterService );

      const result = subject.convert(updatedItem);

      expect(result).toEqual(expect.objectContaining(expectedResult));
    });

    it(`should set priceUnit to 1 if both laborQuanitiy and priceQuantity are null`, () => {
      const updatedItem = {
        ...itemLibraryItem,
        priceQuantity: null,
        laborQuantity: null,
      };
      const expectedResult = {
        sourceId: '1234',
        source: ItemSourceType.Topaz,
        calculationBase: CalculationBaseType.Count, 
        measureType: MeasureType.Count,
        quantity: 7,
        frequency: 3,
        itemDescription: 'Test Item',
        size: '1 * 3 * 4',
        price: 10,
        labor: 2,
        priceUnit: 1,
        laborUnit: 1,
        catalogNumber: 'cat_5678',
        manufacturerName: 'Test Manufacturer',
        installationType: 'test type',
        color: 'blue',
        material: 'Test Material',
        finish: 'polished',
        isQuotedItem: false,
      }
  
      const subject = TestBed.inject(TopazAssemblyItemConverterService );

      const result = subject.convert(updatedItem);

      expect(result).toEqual(expect.objectContaining(expectedResult));
    });

    it(`should use the priceQuantity for laborUnit if laborQuantity is null`, () => {
      const updatedItem = {
        ...itemLibraryItem,        
        laborQuantity: null,
      };
      const expectedResult = {
        sourceId: '1234',
        source: ItemSourceType.Topaz,
        calculationBase: CalculationBaseType.Count, 
        measureType: MeasureType.Count,
        quantity: 7,
        frequency: 3,
        itemDescription: 'Test Item',
        size: '1 * 3 * 4',
        price: 2.000,
        labor: 0.4,
        priceUnit: 5,
        laborUnit: 5,
        catalogNumber: 'cat_5678',
        manufacturerName: 'Test Manufacturer',
        installationType: 'test type',
        color: 'blue',
        material: 'Test Material',
        finish: 'polished',
        isQuotedItem: false,
      }

      const subject = TestBed.inject(TopazAssemblyItemConverterService );

      const result = subject.convert(updatedItem);

      expect(result).toEqual(expect.objectContaining(expectedResult));
    });

    it(`should set laborUnit to 1 if both laborQuanitiy and priceQuantity are null`, () => {
      const updatedItem = {
        ...itemLibraryItem,
        priceQuantity: null,
        laborQuantity: null,
      };
      const expectedResult = {
        sourceId: '1234',
        source: ItemSourceType.Topaz,
        calculationBase: CalculationBaseType.Count, 
        measureType: MeasureType.Count,
        quantity: 7,
        frequency: 3,
        itemDescription: 'Test Item',
        size: '1 * 3 * 4',
        price: 10,
        labor: 2,
        priceUnit: 1,
        laborUnit: 1,
        catalogNumber: 'cat_5678',
        manufacturerName: 'Test Manufacturer',
        installationType: 'test type',
        color: 'blue',
        material: 'Test Material',
        finish: 'polished',
        isQuotedItem: false,
      }
  
      const subject = TestBed.inject(TopazAssemblyItemConverterService );

      const result = subject.convert(updatedItem);

      expect(result).toEqual(expect.objectContaining(expectedResult));
    });

    it(`should set the measuretype to to length if the measuretype is length`, () => {
      const updatedItem = {
        ...itemLibraryItem,
        priceQuantity: null,
        laborQuantity: null,
        measureType: 'Length',
      };
      const expectedResult = {
        sourceId: '1234',
        source: ItemSourceType.Topaz,
        calculationBase: CalculationBaseType.Count, 
        measureType: MeasureType.Length,
        quantity: 7,
        frequency: 3,
        itemDescription: 'Test Item',
        size: '1 * 3 * 4',
        price: 10,
        labor: 2,
        priceUnit: 1,
        laborUnit: 1,
        catalogNumber: 'cat_5678',
        manufacturerName: 'Test Manufacturer',
        installationType: 'test type',
        color: 'blue',
        material: 'Test Material',
        finish: 'polished',
        isQuotedItem: false,
      }

      const subject = TestBed.inject(TopazAssemblyItemConverterService );

      const result = subject.convert(updatedItem);

      expect(result).toEqual(expect.objectContaining(expectedResult));
    });

    it(`should set the price to 0 if there is no unit price`, () => {
      const updatedItem = {
        ...itemLibraryItem,
        priceQuantity: null,
        laborQuantity: null,
        measureType: 'Length',
        unitPrice: null,
      };
      const expectedResult = {
        sourceId: '1234',
        source: ItemSourceType.Topaz,
        calculationBase: CalculationBaseType.Count, 
        measureType: MeasureType.Length,
        quantity: 7,
        frequency: 3,
        itemDescription: 'Test Item',
        size: '1 * 3 * 4',
        price: 0,
        labor: 2,
        priceUnit: 1,
        laborUnit: 1,
        catalogNumber: 'cat_5678',
        manufacturerName: 'Test Manufacturer',
        installationType: 'test type',
        color: 'blue',
        material: 'Test Material',
        finish: 'polished',
        isQuotedItem: false,
      }

      const subject = TestBed.inject(TopazAssemblyItemConverterService );

      const result = subject.convert(updatedItem);

      expect(result).toEqual(expect.objectContaining(expectedResult));
    });

    it(`should set the labor to 0 if there is no labor hours set`, () => {
      const updatedItem = {
        ...itemLibraryItem,
        priceQuantity: null,
        laborQuantity: null,
        measureType: 'Length',
        unitPrice: null,
        laborHours: null,
      };
      const expectedResult = {
        sourceId: '1234',
        source: ItemSourceType.Topaz,
        calculationBase: CalculationBaseType.Count, 
        measureType: MeasureType.Length,
        quantity: 7,
        frequency: 3,
        itemDescription: 'Test Item',
        size: '1 * 3 * 4',
        price: 0,
        labor: 0,
        priceUnit: 1,
        laborUnit: 1,
        catalogNumber: 'cat_5678',
        manufacturerName: 'Test Manufacturer',
        installationType: 'test type',
        color: 'blue',
        material: 'Test Material',
        finish: 'polished',
        isQuotedItem: false,
      }

  
      const subject = TestBed.inject(TopazAssemblyItemConverterService );

      const result = subject.convert(updatedItem);

      expect(result).toEqual(expect.objectContaining(expectedResult));
    });
  });
});
