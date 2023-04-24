import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

const mapToEstimateLineItem = (takeoff: ActiveTakeoff): Partial<EstimateLineItem> => {
  return {
    id: takeoff.id,
    catalog: takeoff.catalog as any,
    catalogNumber: takeoff.catalogNumber,
    discountMultiplier: 1,
    isAssembly: false,
    itemDescription: takeoff.description,
    itemId: takeoff.itemId,
    itemType: takeoff.itemType,
    labor: takeoff.labor.labor,
    laborQuantity: takeoff.labor.laborQuantity,
    laborTotal: takeoff.labor.laborTotal,
    manufacturer: takeoff.manufacturer,
    measureType: takeoff.measureType,
    netPrice: takeoff.pricing.price,
    origin: Origin.Manual,
    priceQuantity: takeoff.pricing.priceQuantity,
    priceTotal: takeoff.pricing.priceTotal,
    quantity: takeoff.measureType === ItemMeasureType.Count ? takeoff.count : takeoff.length,
    unitPrice: takeoff.pricing.price,
  };
};

export const estimateLineItemMapper = {
  mapToEstimateLineItem,
};
