import { EstimateLineItem, Origin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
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
    children: estimateLineItem.children
      ? mapChildEstimateLineItems(drawing, estimateId, estimateLineItem, takeoff)
      : null,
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
      estimateLineItem.priceOrigin === PriceOrigin.CompanyDefined ? estimateLineItem.unitPrice : takeoff.pricing.price,
    priceOrigin: estimateLineItem.priceOrigin,
  };
  return item;
};

const mapChildEstimateLineItems = (
  drawing: Drawing,
  estimateId,
  estimateLineItem,
  takeoff: ActiveTakeoff
): EstimateLineItem[] => {
  return estimateLineItem.children.map((childItem: EstimateLineItem) => {
    const child = {
      ...childItem,
      id: childItem.id ?? Guid.create().toString(),
      drawingId: drawing?.id,
      estimateId: estimateId,
      discountMultiplier: getEffectiveDiscountMultiplier(childItem, takeoff),
      origin: Origin.Manual,
      priceOrigin: childItem.priceOrigin,
      unitPrice: getEffectiveUnitPrice(childItem, takeoff),
    };
    return child;
   
  });
};

const getEffectiveUnitPrice = (childItem: EstimateLineItem, takeoff: ActiveTakeoff): number => {
  return childItem.priceOrigin === undefined || childItem.priceOrigin === PriceOrigin.CompanyDefined
    ? childItem.unitPrice
    : takeoff.pricing.price;
};

const getEffectiveDiscountMultiplier = (childItem: EstimateLineItem, takeoff: ActiveTakeoff): number => {
  return childItem.netPrice !== undefined &&
    childItem.netPrice !== null &&
    childItem.unitPrice !== undefined &&
    childItem.unitPrice !== null &&
    childItem.unitPrice !== 0
    ? childItem.netPrice / getEffectiveUnitPrice(childItem, takeoff)
    : childItem.discountMultiplier ?? 1;
};
