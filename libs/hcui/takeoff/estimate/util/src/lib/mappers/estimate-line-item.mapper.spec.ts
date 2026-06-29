import { TestBed } from '@angular/core/testing';
import {
  AssemblyCategory,
  AssemblyType,
  CalculationBaseType,
  Catalog,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimateLineItem, LaborOrigin, Origin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { EstimateLineItemMapper } from './estimate-line-item.mapper';

describe('EstimateLineItemMapper', () => {
  let service: EstimateLineItemMapper;

  const undefinedLineItem: EstimateLineItem = {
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

  const estimateLineItem: EstimateLineItem = {
    catalog: Catalog.Custom,
    catalogNumber: 'CAT-123',
    discountMultiplier: 0.9,
    annotationGroupId: 'annotation-group-1',
    annotationId: 'annotation-1',
    drawingId: 'drawing-1',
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
    priceOrigin: PriceOrigin.NotSet,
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
    assemblyProperties: {
      calculationBase: CalculationBaseType.Count,
      itemFrequency: 5,
      itemQuantity: 10,
    },
  };

  const expectedBaseComponentDefinition = {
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
    priceOrigin: PriceOrigin.NotSet,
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
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [EstimateLineItemMapper],
    });
    service = TestBed.inject(EstimateLineItemMapper);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('mapToNewAssemblyComponent', () => {
    it('should map all properties correctly', () => {
      const lineItem: EstimateLineItem = { ...estimateLineItem };

      const result = service.mapToNewAssemblyComponent(lineItem);

      expect(result).toEqual({
        ...expectedBaseComponentDefinition,
        calculationBaseType: CalculationBaseType.Count,
        itemFrequency: 5,
        itemQuantity: 10,
        id: 'line-item-1',
      });
    });

    it('should handle undefined optional properties', () => {
      const result = service.mapToNewAssemblyComponent(undefinedLineItem);

      expect(result.catalogNumber).toBeUndefined();
      expect(result.color).toBeUndefined();
      expect(result.finish).toBeUndefined();
      expect(result.installationType).toBeUndefined();
      expect(result.material).toBeUndefined();
      expect(result.upc).toBeUndefined();
      expect(result.tsi).toBeUndefined();
      expect(result.calculationBaseType).toBeUndefined();
      expect(result.id).toBe('line-item-1');
    });
  });

  describe('mapToComponentDefinition', () => {
    it('should map all properties correctly', () => {
      const lineItem: EstimateLineItem = { ...estimateLineItem };

      const result = service.mapToComponentDefinition(lineItem);

      expect(result).toEqual(expectedBaseComponentDefinition);
    });

    it('should handle undefined optional properties', () => {
      const result = service.mapToComponentDefinition(undefinedLineItem);

      expect(result.catalogNumber).toBeUndefined();
      expect(result.color).toBeUndefined();
      expect(result.finish).toBeUndefined();
      expect(result.installationType).toBeUndefined();
      expect(result.material).toBeUndefined();
      expect(result.upc).toBeUndefined();
      expect(result.tsi).toBeUndefined();
    });
  });

  describe('mapToNewAssemblyHeader', () => {
    it('should map all properties correctly', () => {
      const lineItem: EstimateLineItem = { ...estimateLineItem };
      lineItem.assemblyCount = 5;
      lineItem.assemblyLength = 12.5;

      const result = service.mapToNewAssemblyHeader(lineItem);

      expect(result).toEqual({
        annotationGroupId: 'annotation-group-1',
        assemblyCategory: estimateLineItem.assemblyCategory,
        assemblyType: estimateLineItem.assemblyType,
        assemblyCount: 5,
        assemblyLength: 12.5,
        catalog: Catalog.Custom,
        description: 'Test Item',
        drawingId: 'drawing-1',
        id: 'line-item-1',
        itemId: 'item-123',
        workBreakdown1: 'workBreakdown1',
        workBreakdown2: 'workBreakdown2',
        workBreakdown3: 'workBreakdown3',
        workBreakdown4: 'workBreakdown4',
        workBreakdown5: 'workBreakdown5',
        workBreakdown6: 'workBreakdown6',
        wbsMetadata: {},
      });
    });

    it('should use default value 0 when assemblyCount is undefined', () => {
      const lineItem: EstimateLineItem = {
        id: 'line-item-id',
        estimateId: 'estimate-id',
        annotationGroupId: 'annotation-group-id',
        assemblyType: AssemblyType.Count,
        assemblyCategory: AssemblyCategory.Assembly,
        catalog: Catalog.Custom,
        itemDescription: 'Assembly description',
        itemId: 'item-id',
        assemblyCount: undefined,
        assemblyLength: 10.5,
        drawingId: 'drawing-id',
        workBreakdown1: 'wbs1',
        workBreakdown2: 'wbs2',
        workBreakdown3: 'wbs3',
        workBreakdown4: 'wbs4',
        workBreakdown5: 'wbs5',
        workBreakdown6: 'wbs6',
        wbsMetadata: { key: { nodeId: 'wbs-id', treeId: 'tree-id', forestId: 'forest-id', categoryName: 'WBS Name' } },
      };

      const result = service.mapToNewAssemblyHeader(lineItem);

      expect(result).toEqual({
        annotationGroupId: lineItem.annotationGroupId,
        assemblyCategory: lineItem.assemblyCategory,
        assemblyType: lineItem.assemblyType,
        assemblyCount: 0,
        assemblyLength: 10.5,
        catalog: lineItem.catalog,
        description: lineItem.itemDescription,
        drawingId: lineItem.drawingId,
        id: lineItem.id,
        itemId: lineItem.itemId,
        workBreakdown1: lineItem.workBreakdown1,
        workBreakdown2: lineItem.workBreakdown2,
        workBreakdown3: lineItem.workBreakdown3,
        workBreakdown4: lineItem.workBreakdown4,
        workBreakdown5: lineItem.workBreakdown5,
        workBreakdown6: lineItem.workBreakdown6,
        wbsMetadata: lineItem.wbsMetadata,
      });
    });

    it('should use default value 0 when assemblyLength is undefined', () => {
      const lineItem: EstimateLineItem = {
        id: 'line-item-id',
        estimateId: 'estimate-id',
        annotationGroupId: 'annotation-group-id',
        assemblyType: AssemblyType.Count,
        assemblyCategory: AssemblyCategory.Assembly,
        catalog: Catalog.Custom,
        itemDescription: 'Assembly description',
        itemId: 'item-id',
        assemblyCount: 5,
        assemblyLength: undefined,
        drawingId: 'drawing-id',
        workBreakdown1: 'wbs1',
        workBreakdown2: 'wbs2',
        workBreakdown3: 'wbs3',
        workBreakdown4: 'wbs4',
        workBreakdown5: 'wbs5',
        workBreakdown6: 'wbs6',
        wbsMetadata: { key: { nodeId: 'wbs-id', treeId: 'tree-id', forestId: 'forest-id', categoryName: 'WBS Name' } },
      };

      const result = service.mapToNewAssemblyHeader(lineItem);

      expect(result).toEqual({
        annotationGroupId: lineItem.annotationGroupId,
        assemblyCategory: lineItem.assemblyCategory,
        assemblyType: lineItem.assemblyType,
        assemblyCount: 5,
        assemblyLength: 0,
        catalog: lineItem.catalog,
        description: lineItem.itemDescription,
        drawingId: lineItem.drawingId,
        id: lineItem.id,
        itemId: lineItem.itemId,
        workBreakdown1: lineItem.workBreakdown1,
        workBreakdown2: lineItem.workBreakdown2,
        workBreakdown3: lineItem.workBreakdown3,
        workBreakdown4: lineItem.workBreakdown4,
        workBreakdown5: lineItem.workBreakdown5,
        workBreakdown6: lineItem.workBreakdown6,
        wbsMetadata: lineItem.wbsMetadata,
      });
    });
  });

  describe('mapToCreateComponentLineItemRequest', () => {
    it('should map all properties correctly', () => {
      const lineItem: EstimateLineItem = { ...estimateLineItem };

      const result = service.mapToCreateComponentLineItemRequest(lineItem);

      expect(result).toEqual({
        ...expectedBaseComponentDefinition,
        annotationGroupId: 'annotation-group-1',
        annotationId: 'annotation-1',
        drawingId: 'drawing-1',
        estimateId: 'estimate-1',
        id: 'line-item-1',
        isAutomaticFitting: undefined,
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
      const result = service.mapToCreateComponentLineItemRequest(undefinedLineItem);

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
