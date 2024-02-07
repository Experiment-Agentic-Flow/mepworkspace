/* eslint-disable @typescript-eslint/no-use-before-define */
import {
  AccubidData,
  Contributor,
  DiscoveryItem,
  DiscoveryItemResponse,
  LuckinsData,
  TraserData,
} from '@hcworkspace/shared/content/provider/topaz/discovery/model';

const mapToDiscoveryItem = (response: DiscoveryItemResponse): DiscoveryItem => {
  const discoveryItem = new DiscoveryItem();
  discoveryItem.catalogNumber = response.references.catalogNumber;
  discoveryItem.id = response.componentId;
  discoveryItem.itemType = response.product.type;
  discoveryItem.itemDescription = response.product.name;
  discoveryItem.manufacturerName = response.product.manufacturerName;
  discoveryItem.measureType = response.attributes.measureType;
  discoveryItem.size = componentSize(response);

  const priceLaborDetail = determinePriceLaborDetail(response);
  discoveryItem.laborHours = priceLaborDetail.laborHours;
  discoveryItem.laborQuantity = priceLaborDetail.laborQuantity;
  discoveryItem.priceQuantity = priceLaborDetail.priceQuantity;
  discoveryItem.unitPrice = priceLaborDetail.unitPrice;

  discoveryItem.modelSources = determineModelSources(response);

  return discoveryItem;
};

const componentSize = (response: DiscoveryItemResponse): string => {
  return response.componentName && response.componentName !== 'NULL' ? response.componentName : 'No Size';
};

const revertComponentSize = (size: string): string => {
  return size === 'No Size' ? 'NULL' : size;
};

const determinePriceLaborDetail = (
  response: DiscoveryItemResponse
): {
  unitPrice: number;
  laborHours: number;
  priceQuantity: number;
  laborQuantity: number;
  laborUnit: string;
  priceUnit: string;
  currency: string;
} => {
  let unitPrice: number;
  let laborHours: number;
  let priceQuantity: number;
  let laborQuantity: number;
  let laborUnit: string;
  let priceUnit: string;
  let currency: string;

  if (response.contributors) {
    const traserPricing = response.contributors?.find(
      (contributor) => contributor.provider === Contributor.Traser
    )?.pricing;

    const luckinsData = response.contributors?.find((contributor) => contributor.provider === Contributor.Luckins)
      ?.data as LuckinsData;

    const luckinsPricing = response.contributors?.find(
      (contributor) => contributor.provider === Contributor.Luckins
    )?.pricing;

    if (luckinsData && luckinsPricing) {
      laborHours = isNaN(+luckinsData.labor) ? undefined : +luckinsData.labor;
      laborQuantity = luckinsPricing.uomQuantity;
      priceQuantity = luckinsPricing.uomQuantity;
      unitPrice = luckinsPricing.list;
    }

    if (traserPricing) {
      unitPrice = traserPricing.list as number;
      priceQuantity = traserPricing.uomQuantity as number;
      priceUnit = traserPricing.uom?.trim();
      currency = traserPricing.currencyCode;
    }

    const accubidData = response?.contributors?.find((contributor) => contributor.provider === Contributor.Accubid)
      ?.data as AccubidData;

    if (accubidData) {
      laborHours = accubidData.accubidLabor as number;
      laborQuantity = accubidData.uomQuantity as number;
      laborUnit = accubidData.uom.trim();
    }

    const mcaaLabor = response.contributors?.find(
      (contributor) => contributor.provider === Contributor.MCAA
    )?.labor;

    if (mcaaLabor) {
      laborHours = mcaaLabor.rates.find(r => r.type === 'com').value;
      laborQuantity = mcaaLabor.uomQuantity;
    }

    // The below appears to be attempting to default the price and labor quantities (to match) if one or the other is missing. 
    // Added a guard to check if price or laborHour values exists or else we risk providing the wrong values
    // The responsbilities should be reviewed by HON-19504
    if (!unitPrice && !priceQuantity && laborQuantity) {
      priceQuantity = laborQuantity;
    } 
    else if (priceQuantity && !laborQuantity && !laborHours) {
      laborQuantity = priceQuantity;
    }
    else if (!priceQuantity && !laborQuantity && !unitPrice && !laborHours) {
      priceQuantity = 1;
      laborQuantity = 1;
    }
  }
  return {
    unitPrice,
    laborHours,
    priceQuantity,
    laborQuantity,
    laborUnit,
    priceUnit,
    currency,
  };
};

const determineModelSources = (response: DiscoveryItemResponse): string[] => {
  const sources = [];
  if (response.references.internalSources?.find((src) => src === 'BuildingData') != undefined) {
    sources.push('buildingData');
  }
  if (response.contributors?.find((cont) => cont.provider === 'materia') != undefined) {
    sources.push('materia');
  }
  return sources;
};

export const discoveryItemMapper = {
  mapToDiscoveryItem,
  determinePriceLaborDetail,
  componentSize,
  determineModelSources,
  revertComponentSize,
};
