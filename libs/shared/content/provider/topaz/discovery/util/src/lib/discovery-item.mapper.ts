/* eslint-disable @typescript-eslint/no-use-before-define */
import {
  AccubidData,
  Contributor,
  DiscoveryItem,
  DiscoveryItemResponse,
  LuckinsData,
  NECAData,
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
  discoveryItem.laborValues = priceLaborDetail.laborValues;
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
  laborValues: Map<string, number>;
  priceUnit: string;
  currency: string;
} => {
  let unitPrice: number;
  let laborHours: number;
  let priceQuantity: number;
  let laborQuantity: number;
  let laborUnit: string;
  let laborValues: Map<string, number>;
  let priceUnit: string;
  let currency: string;

  laborValues = new Map<string, number>();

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
      laborValues.set("TrimbleLabor", laborHours);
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
      laborValues.set('TrimbleLabor', laborHours);
      laborQuantity = accubidData.uomQuantity as number;
      laborUnit = accubidData.uom.trim();
    }

    const NECAData = response?.contributors?.find((contributor) => contributor.provider === Contributor.NECA)
    ?.data as NECAData;

    if (NECAData) {
      laborQuantity = NECAData.uomQuantity as number;
      laborUnit = NECAData.uom.trim();
      laborValues.set('NECANormal', NECAData.normalRate);
      laborValues.set('NECADifficult', NECAData.difficultRate);
      laborValues.set('NECAVeryDifficult', NECAData.veryDifficultRate);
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
    laborValues,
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
