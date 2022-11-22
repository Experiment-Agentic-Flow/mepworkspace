import {
  AccubidData,
  DiscoveryItem,
  DiscoveryItemResponse,
  TraserData,
} from '@hcworkspace/shared/content/provider/topaz/discovery/model';

//https://jira.trimble.tools/browse/HON-17571 - Should remove the isSplitPriceLaborEnabled and code changes
const mapToDiscoveryItem = (response: DiscoveryItemResponse, isSplitPriceLaborEnabled = false): DiscoveryItem => {
  const discoveryItem = new DiscoveryItem();
  discoveryItem.catalogNumber = response.references.catalogNumber;
  discoveryItem.id = response.componentId;
  discoveryItem.itemType = response.product.class;
  discoveryItem.itemDescription = response.product.description;
  discoveryItem.manufacturerName = response.product.manufacturerName;
  discoveryItem.measureType = response.attributes.measureType;
  discoveryItem.size = componentSize(response);

  const priceLaborDetail = determinePriceLaborDetail(response, isSplitPriceLaborEnabled);
  discoveryItem.laborHours = priceLaborDetail.laborHours;
  discoveryItem.laborQuantity = priceLaborDetail.laborQuantity;
  discoveryItem.priceQuantity = priceLaborDetail.priceQuantity;
  discoveryItem.priceLaborUnit = priceLaborDetail.priceLaborUnit;
  discoveryItem.unitPrice = priceLaborDetail.unitPrice;

  discoveryItem.modelSources = determineModelSources(response);

  return discoveryItem;
};

const componentSize = (response: DiscoveryItemResponse): string => {
  return response.componentName && response.componentName !== 'NULL' ? response.componentName : 'No Size';
};

const determinePriceLaborDetail = (
  response: DiscoveryItemResponse,
  isSplitPriceLaborEnabled: boolean
): {
  unitPrice: number;
  laborHours: number;
  priceQuantity: number;
  laborQuantity: number;
  priceLaborUnit: number;
} => {
  let unitPrice: number;
  let laborHours: number;
  let priceQuantity: number;
  let laborQuantity: number;
  let priceLaborUnit: number;

  if (response.contributors) {
    const traserData = response.contributors?.find((contributor) => contributor.provider === 'traser')
      ?.data as TraserData;

    if (traserData) {
      unitPrice = traserData.column3Price as number;
      priceQuantity = traserData.uomQuantity as number;
    }

    const accubidData = response?.contributors?.find((contributor) => contributor.provider === 'accubid')
      ?.data as AccubidData;

    if (accubidData) {
      laborHours = accubidData.accubidLabor as number;
      laborQuantity = accubidData.uomQuantity as number;
    }

    if (!isSplitPriceLaborEnabled) {
      if (priceQuantity > 0 && laborQuantity > 0) {
        if (priceQuantity > laborQuantity) {
          laborHours = laborHours * (priceQuantity / laborQuantity);
          priceLaborUnit = priceQuantity;
        } else {
          unitPrice = unitPrice * (laborQuantity / priceQuantity);
          priceLaborUnit = laborQuantity;
        }
      } else if (priceQuantity > 0) {
        priceLaborUnit = priceQuantity;
      } else {
        priceLaborUnit = laborQuantity;
      }
    }
  }
  return {
    unitPrice,
    laborHours,
    priceQuantity,
    laborQuantity,
    priceLaborUnit,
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

export const discoveryItemMapper = { mapToDiscoveryItem, determinePriceLaborDetail, componentSize };
