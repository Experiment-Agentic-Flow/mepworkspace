import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { DiscountOrigin, EstimateLineItem, LaborOrigin, Origin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { Guid } from 'guid-typescript';

export const mapToEstimateLineItem = (
  takeoff: ActiveTakeoff,
  drawing: Drawing,
  estimateId,
  estimateLineItem: Partial<EstimateLineItem>
): Partial<EstimateLineItem> => {
  const item = {
    catalog: estimateLineItem.catalog,
    catalogNumber: takeoff.catalogNumber,
    children: estimateLineItem.children ? mapChildEstimateLineItems(drawing, estimateId, estimateLineItem) : null,
    discountMultiplier: estimateLineItem.discountMultiplier == null ? 1 : estimateLineItem.discountMultiplier,
    drawingId: drawing ? drawing.id : estimateId,
    estimateId: estimateId,
    id: takeoff.id ?? estimateLineItem.id,
    isAssembly: estimateLineItem.isAssembly,
    itemDescription: takeoff.description,
    itemId: takeoff.itemId,
    itemType: takeoff.itemType,
    componentProperties: estimateLineItem.componentProperties,
    labor: takeoff.labor.labor,
    laborValues: takeoff.labor.laborValues,
    laborQuantity: takeoff.labor.laborQuantity,
    laborTotal: takeoff.labor.laborTotal,
    manufacturer: takeoff.manufacturer,
    measureType: takeoff.measureType,
    netPrice: takeoff.pricing.price,
    origin: Origin.Manual,
    priceQuantity: takeoff.pricing.priceQuantity,
    priceTotal: takeoff.pricing.priceTotal,
    quantity: takeoff.measureType === ItemMeasureType.Count ? takeoff.count : takeoff.length,
    unitPrice:
      estimateLineItem.priceOrigin === PriceOrigin.CompanyDefined ||
      estimateLineItem.discountOrigin === DiscountOrigin.CompanyDefined
        ? estimateLineItem.unitPrice
        : takeoff.pricing.price,
    priceOrigin: estimateLineItem.priceOrigin,
    discountOrigin: estimateLineItem.discountOrigin,
    laborType: estimateLineItem.laborType,
    laborOrigin: estimateLineItem.laborOrigin,
  };
  return item;
};

const mapChildEstimateLineItems = (
  drawing: Drawing,
  estimateId: string,
  estimateLineItem: Partial<EstimateLineItem>
): EstimateLineItem[] => {
  return estimateLineItem.children.map((childItem: EstimateLineItem) => {
    const child = {
      ...childItem,
      id: childItem.id ?? Guid.create().toString(),
      drawingId: drawing?.id,
      estimateId: estimateId,
      discountMultiplier: childItem.discountMultiplier ?? 1,
      origin: Origin.Manual,
      priceOrigin: childItem.priceOrigin,
      discountOrigin: childItem.discountOrigin,
      unitPrice: childItem.unitPrice,
      laborType: childItem.laborType,
      laborOrigin: childItem.laborOrigin,
    };
    return child;
  });
};
