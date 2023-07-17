import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyContentItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Guid } from 'guid-typescript';

const mapToEstimateLineItem = (
  takeoff: ActiveTakeoff,
  drawing: Drawing,
  estimateId,
  estimateLineItem: Partial<EstimateLineItem>
): Partial<EstimateLineItem> => {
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
    assemblyCount: estimateLineItem.isAssembly ? (takeoff.count === null ? undefined : takeoff.count) : undefined,
    assemblyLength: estimateLineItem.isAssembly ? (takeoff.length === null ? undefined : takeoff.length) : undefined,
    children: estimateLineItem.children ? mapChildEstimateLineItems(drawing, estimateId, estimateLineItem) : null,
    drawingId: drawing?.id,
    drawingName: drawing?.name,
    estimateId: estimateId,
  };
};

const mapChildEstimateLineItems = (drawing: Drawing, estimateId, estimateLineItem): EstimateLineItem[] => {
  return estimateLineItem.children.map((childItem: AssemblyContentItem) => {
    return {
      ...childItem,
      id: Guid.create().toString(),
      drawingId: drawing?.id,
      drawingName: drawing?.name,
      estimateId: estimateId,
      discountMultiplier: 1,
      labor: childItem.laborHours,
      manufacturer: childItem.manufacturerName,
      material: childItem.materialName,
      origin: Origin.Manual,
      quantity: childItem.totalQuantity,
      isAssembly: false,
      assemblyItemQuantity: childItem.quantity,
      laborTotal: 0,
      netPrice: 0,
      priceTotal: 0,
    };
  });
};

export const estimateLineItemMapper = {
  mapToEstimateLineItem,
};
