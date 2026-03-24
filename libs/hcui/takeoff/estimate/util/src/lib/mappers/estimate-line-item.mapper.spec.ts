import { TestBed } from '@angular/core/testing';
import { CalculationBaseType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimateLineItem, LaborOrigin, Origin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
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

  describe('mapEstimateLineItemToNewAssemblyComponent', () => {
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
          material: 'Steel',
          color: 'red',
          finish: 'polished',
          installationType: 'welded',
          upc: 'UPC-123',
          tsi: 'TSI-123',
        },
        assemblyProperties: {
          calculationBase: CalculationBaseType.Count,
          itemFrequency: 5,
          itemQuantity: 10,
        },
      };

      const result = service.mapEstimateLineItemToNewAssemblyComponent(lineItem);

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
        tsi: 'TSI-123',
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

      const result = service.mapEstimateLineItemToNewAssemblyComponent(lineItem);

      expect(result.catalogNumber).toBeUndefined();
      expect(result.color).toBeUndefined();
      expect(result.finish).toBeUndefined();
      expect(result.installationType).toBeUndefined();
      expect(result.material).toBeUndefined();
      expect(result.upc).toBeUndefined();
      expect(result.tsi).toBeUndefined();
      expect(result.calculationBaseType).toBeUndefined();
    });
  });

  describe('mapEstimateLineItemToComponentDefinition', () => {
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
          material: 'Steel',
          color: 'red',
          finish: 'polished',
          installationType: 'welded',
          upc: 'UPC-123',
          tsi: 'TSI-123',
        },
        assemblyProperties: {
          calculationBase: CalculationBaseType.Count,
          itemFrequency: 5,
          itemQuantity: 10,
        },
      };

      const result = service.mapEstimateLineItemToComponentDefinition(lineItem);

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
        tsi: 'TSI-123',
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

      const result = service.mapEstimateLineItemToComponentDefinition(lineItem);

      expect(result.catalogNumber).toBeUndefined();
      expect(result.color).toBeUndefined();
      expect(result.finish).toBeUndefined();
      expect(result.installationType).toBeUndefined();
      expect(result.material).toBeUndefined();
      expect(result.upc).toBeUndefined();
      expect(result.tsi).toBeUndefined();
    });
  });

  describe('mapEstimateLineItemToCreateLineItemRequest', () => {
    it('should map all properties correctly', () => {
      const lineItem: EstimateLineItem = {
        catalog: Catalog.Custom,
        catalogNumber: 'CAT-123',
        discountMultiplier: 0.9,
        estimateId: 'estimate-1',
        annotationGroupId: 'annotation-group-1',
        annotationId: 'annotation-1',
        drawingId: 'drawing-1',
        isAutomaticFitting: false,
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
        workBreakdown1: 'workBreakdown1',
        workBreakdown2: 'workBreakdown2',
        workBreakdown3: 'workBreakdown3',
        workBreakdown4: 'workBreakdown4',
        workBreakdown5: 'workBreakdown5',
        workBreakdown6: 'workBreakdown6',
        componentProperties: {
          material: 'Steel',
          color: 'red',
          finish: 'polished',
          installationType: 'welded',
          upc: 'UPC-123',
          tsi: 'TSI-123',
        },
      };

      const result = service.mapEstimateLineItemToCreateLineItemRequest(lineItem);

      expect(result).toEqual({
        catalog: Catalog.Custom,
        catalogNumber: 'CAT-123',
        discountMultiplier: 0.9,
        itemDescription: 'Test Item',
        itemId: 'item-123',
        itemType: 'pipe',
        labor: 10.5,
        laborOrigin: LaborOrigin.Estimate,
        laborQuantity: 10,
        laborType: LaborUnits.TrimbleLabor,
        laborValues: { default: 10.5 },
        manufacturer: 'Test Manufacturer',
        measureType: ItemMeasureType.Count,
        netPrice: 100,
        origin: Origin.Manual,
        priceOrigin: PriceOrigin.None,
        priceQuantity: 10,
        sizes: ['2', 'inch'],
        sizeString: '2"',
        unitPrice: 10,
        color: 'red',
        finish: 'polished',
        installationType: 'welded',
        material: 'Steel',
        upc: 'UPC-123',
        tsi: 'TSI-123',
        annotationGroupId: 'annotation-group-1',
        annotationId: 'annotation-1',
        drawingId: 'drawing-1',
        estimateId: 'estimate-1',
        id: 'line-item-1',
        isAutomaticFitting: false,
        quantity: 10,
        wbsMetadata: {},
        workBreakdown1: 'workBreakdown1',
        workBreakdown2: 'workBreakdown2',
        workBreakdown3: 'workBreakdown3',
        workBreakdown4: 'workBreakdown4',
        workBreakdown5: 'workBreakdown5',
        workBreakdown6: 'workBreakdown6',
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

      const result = service.mapEstimateLineItemToCreateLineItemRequest(lineItem);
      expect(result.catalogNumber).toBeUndefined();
      expect(result.color).toBeUndefined();
      expect(result.finish).toBeUndefined();
      expect(result.installationType).toBeUndefined();
      expect(result.material).toBeUndefined();
      expect(result.upc).toBeUndefined();
      expect(result.tsi).toBeUndefined();
      expect(result.annotationGroupId).toBeUndefined();
      expect(result.annotationId).toBeUndefined();
      expect(result.drawingId).toBeUndefined();
      expect(result.isAutomaticFitting).toBeUndefined();
      expect(result.wbsMetadata).toEqual({});
      expect(result.workBreakdown1).toBeUndefined();
      expect(result.workBreakdown2).toBeUndefined();
      expect(result.workBreakdown3).toBeUndefined();
      expect(result.workBreakdown4).toBeUndefined();
      expect(result.workBreakdown5).toBeUndefined();
      expect(result.workBreakdown6).toBeUndefined();
    });
  });
});
