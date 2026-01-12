import { TestBed } from '@angular/core/testing';
import { CalculationBaseType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem, LaborOrigin, Origin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimateLineItemMapper } from './estimate-line-item.mapper';

describe('EstimateLineItemMapper', () => {
  let service: EstimateLineItemMapper;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [EstimateLineItemMapper],
    });
    service = TestBed.inject(EstimateLineItemMapper);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('mapEstimateLineItemToReplaceAssemblyComponent', () => {
    it('should map all properties correctly', () => {
      const lineItem: EstimateLineItem = {
        catalog: Catalog.Custom,
        catalogNumber: 'CAT-123',
        discountMultiplier: 0.9,
        estimateId: 'estimate-1',
        id: 'line-item-1',
        isAssembly: true,
        itemDescription: 'Test Item',
        itemId: 'item-123',
        itemType: 'pipe',
        labor: 10.5,
        laborTotal: 105,
        laborOrigin: LaborOrigin.Estimate,
        laborQuantity: 10,
        laborType: LaborUnits.TrimbleLabor,
        laborValues: { default: 10.5 },
        manufacturer: 'Test Manufacturer',
        material: 'Steel',
        measureType: ItemMeasureType.Count,
        netPrice: 100,
        origin: Origin.Manual,
        priceOrigin: PriceOrigin.None,
        priceQuantity: 10,
        priceTotal: 1000,
        quantity: 10,
        sizeString: '2"',
        sizes: ['2', 'inch'],
        unitPrice: 10,
        wbsMetadata: {},
        componentProperties: {
          color: 'red',
          finish: 'polished',
          installationType: 'welded',
          upc: 'UPC-123',
        },
        assemblyProperties: {
          calculationBase: CalculationBaseType.Count,
          itemFrequency: 5,
          itemQuantity: 10,
        },
      };

      const result = service.mapEstimateLineItemToReplaceAssemblyComponent(lineItem);

      expect(result).toEqual({
        catalog: Catalog.Custom,
        catalogNumber: 'CAT-123',
        color: 'red',
        discountMultiplier: 0.9,
        finish: 'polished',
        installationType: 'welded',
        itemDescription: 'Test Item',
        itemId: 'item-123',
        itemType: 'pipe',
        labor: 10.5,
        laborOrigin: LaborOrigin.Estimate,
        laborQuantity: 10,
        laborType: LaborUnits.TrimbleLabor,
        laborValues: { default: 10.5 },
        manufacturer: 'Test Manufacturer',
        material: 'Steel',
        measureType: ItemMeasureType.Count,
        netPrice: 100,
        origin: Origin.Manual,
        priceOrigin: PriceOrigin.None,
        priceQuantity: 10,
        sizes: ['2', 'inch'],
        sizeString: '2"',
        unitPrice: 10,
        upc: 'UPC-123',
        calculationBaseType: CalculationBaseType.Count,
        itemFrequency: 5,
        itemQuantity: 10,
      });
    });

    it('should handle undefined optional properties', () => {
      const lineItem: EstimateLineItem = {
        catalog: Catalog.Custom,
        discountMultiplier: 1,
        estimateId: 'estimate-1',
        id: 'line-item-1',
        isAssembly: false,
        itemDescription: 'Simple Item',
        itemId: 'item-456',
        itemType: 'fitting',
        labor: 5,
        laborTotal: 50,
        laborQuantity: 10,
        laborValues: {},
        manufacturer: '',
        material: '',
        netPrice: 50,
        origin: Origin.Manual,
        priceQuantity: 10,
        priceTotal: 500,
        quantity: 10,
        sizeString: '',
        sizes: [],
        unitPrice: 5,
        wbsMetadata: {},
      };

      const result = service.mapEstimateLineItemToReplaceAssemblyComponent(lineItem);

      expect(result.catalogNumber).toBeUndefined();
      expect(result.color).toBeUndefined();
      expect(result.finish).toBeUndefined();
      expect(result.installationType).toBeUndefined();
      expect(result.upc).toBeUndefined();
      expect(result.calculationBaseType).toBeUndefined();
    });
  });
});
