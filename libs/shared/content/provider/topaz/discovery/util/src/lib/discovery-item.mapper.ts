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
  discoveryItem.itemType = response.product.class;
  discoveryItem.itemDescription = response.product.description;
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
    const traserData = response.contributors?.find((contributor) => contributor.provider === Contributor.Traser)
      ?.data as TraserData;

    const luckinsData = response.contributors?.find((contributor) => contributor.provider === Contributor.Luckins)
      ?.data as LuckinsData;
    if (luckinsData) {
      laborHours = +luckinsData.labor;
      laborQuantity = luckinsData.uomQuantity;
      priceQuantity = luckinsData.uomQuantity;
      unitPrice = +luckinsData.listPrice;
    }

    if (traserData) {
      unitPrice = traserData.column3Price as number;
      priceQuantity = traserData.uomQuantity as number;
      priceUnit = traserData.uom?.trim();
      currency = traserData.currency;
    }

    const accubidData = response?.contributors?.find((contributor) => contributor.provider === Contributor.Accubid)
      ?.data as AccubidData;

    if (accubidData) {
      laborHours = accubidData.accubidLabor as number;
      laborQuantity = accubidData.uomQuantity as number;
      laborUnit = accubidData.uom.trim();
    }

    if (!priceQuantity && laborQuantity) {
      priceQuantity = laborQuantity;
    } else if (!priceQuantity && !laborQuantity) {
      priceQuantity = 1;
      laborQuantity = 1;
    }
    if (priceQuantity && !laborQuantity) {
      laborQuantity = priceQuantity;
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
  revertComponentSize
};
