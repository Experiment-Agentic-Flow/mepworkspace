import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyContentItem } from '@hcworkspace/hcui/takeoff/assemblies/model';

const mapToEstimateLineItem = (takeoff: ActiveTakeoff, estimateLineItem: Partial<EstimateLineItem>): Partial<EstimateLineItem> => {
  return {
    id: takeoff.id,
    catalog: takeoff.catalog as any,
    catalogNumber: takeoff.catalogNumber,
    discountMultiplier: 1,
    isAssembly: estimateLineItem.isAssembly,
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
    assemblyCount: estimateLineItem.isAssembly ? takeoff.count : undefined,
    assemblyLength: estimateLineItem.isAssembly ? takeoff.length : undefined,
    children: estimateLineItem.children ? mapChildEstimateLineItems(takeoff, estimateLineItem): null
  };
};

const mapChildEstimateLineItems = (takeoff: ActiveTakeoff, estimateLineItem): EstimateLineItem[] => {
  return estimateLineItem.children.map((childItem: AssemblyContentItem) => {
    return {
      itemId: childItem.itemId,
      itemDescription: childItem.itemDescription,
      catalog: childItem.catalog as any,
      discountMultiplier: 1,
      itemType: childItem.itemType,
      labor: childItem.laborHours,
      manufacturer: childItem.manufacturerName,
      catalogNumber: childItem.catalogNumber,
      material: childItem.materialName,
      measureType: childItem.measureType,     
      origin: Origin.Manual,
      priceQuantity: childItem.priceQuantity,
      laborQuantity: childItem.laborQuantity,
      quantity: childItem.totalQuantity,
      unitPrice: childItem.unitPrice,
      isAssembly: false,
      assemblyItemFrequency: childItem.assemblyItemFrequency,
      assemblyItemQuantity: childItem.quantity,
      laborTotal: 0,
      netPrice: 0,
      priceTotal: 0
    }
  });
}

export const estimateLineItemMapper = {
  mapToEstimateLineItem,
};
