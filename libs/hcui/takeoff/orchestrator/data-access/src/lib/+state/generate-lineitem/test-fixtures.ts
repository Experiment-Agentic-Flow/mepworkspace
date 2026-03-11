import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

export const createMockActiveTakeoff = (overrides: Partial<ActiveTakeoff> = {}): ActiveTakeoff => {
  return {
    id: '123456',
    catalogNumber: 'catalog-number-1',
    description: 'description',
    itemId: 'item-id',
    itemType: 'item-type',
    manufacturer: 'manufacturer',
    measureType: overrides.measureType || ItemMeasureType.Length,
    count: 5,
    pricing: {
      price: 3.89,
      priceQuantity: 2.5,
      priceTotal: 7.54,
      ...overrides.pricing,
    },
    labor: {
      labor: 3,
      laborUnit: 5.4,
      laborTotal: 22.5,
      ...overrides.labor,
    },
    ...overrides,
  };
};

export const createMockAnnotationGroup = (overrides: any = {}): any => {
  return {
    id: 'ann_12345',
    estimateLineItemId: '123',
    annotations: [{ id: '5678' }],
    description: 'description',
    sourceName: 'recepticle',
    ...overrides,
  };
};

export const createMockDrawing = (overrides: Partial<Drawing> = {}): Drawing => {
  return {
    id: 'draw_123456',
    name: 'test drawing',
    ...overrides,
  } as Drawing;
};

export const createPartialLineItem = (overrides: Partial<EstimateLineItem> = {}): Partial<EstimateLineItem> => {
  return {
    material: 'copper',
    sizeString: '1/4',
    sizes: ['1/4', '1/2'],
    componentProperties: {
      installationType: 'installation-type',
    },
    ...overrides,
  };
};

export const createMockWbsNodes = (): WbsNodeExtended[] => {
  return [
    {
      id: 'ab1817b6-efdc-0301-cd37-5772ee3b75d9',
      nodeName: 'wire',
      treeId: 'f4c0e94c-5182-4514-9502-9678ddf3199c',
      forestId: 'MepWbsCustomerForest_1591863922332721_dev',
      treeName: 'Work Breakdown',
      color: '#363545',
      isSelected: true,
    },
  ];
};

export const createMockMappedLineItem = (
  activeTakeoff: ActiveTakeoff,
  drawing: Drawing,
  estimateId: string,
  partialLineItem: Partial<EstimateLineItem>
): any => {
  return {
    id: activeTakeoff.id,
    catalogNumber: activeTakeoff.catalogNumber,
    material: partialLineItem.material,
    sizeString: partialLineItem.sizeString,
    sizes: partialLineItem.sizes,
    componentProperties: partialLineItem.componentProperties,
    itemDescription: activeTakeoff.description,
    drawingId:
      partialLineItem?.drawingId !== undefined ? partialLineItem.drawingId : (drawing?.id ?? null),
    estimateId: estimateId,
    children: null,
    discountMultiplier: 1,
    isAssembly: partialLineItem.isAssembly,
    itemId: activeTakeoff.itemId,
    itemType: activeTakeoff.itemType,
    labor: activeTakeoff.labor.labor,
    laborQuantity: activeTakeoff.labor.laborQuantity,
    laborTotal: activeTakeoff.labor.laborTotal,
    manufacturer: activeTakeoff.manufacturer,
    measureType: activeTakeoff.measureType,
    netPrice: activeTakeoff.pricing.price,
    origin: 'Manual',
    priceQuantity: activeTakeoff.pricing.priceQuantity,
    priceTotal: activeTakeoff.pricing.priceTotal,
    unitPrice: activeTakeoff.pricing.price,
    quantity: activeTakeoff.measureType === 'count' ? activeTakeoff.count : activeTakeoff.length,
  };
};
