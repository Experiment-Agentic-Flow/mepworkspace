import {
  AccubidData,
  Contributor,
  DiscoveryItem,
  DiscoveryItemResponse,
} from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { LaborValues, LengthCountAssemblyComponent } from '@hcworkspace/shared/content/provider/model';

const mapToDiscoveryItem = (response: DiscoveryItemResponse, laborUnits: LaborUnits): DiscoveryItem => {
  const discoveryItem = new DiscoveryItem();
  discoveryItem.catalogNumber = response.references?.catalogNumber;
  discoveryItem.color = response.attributes.color;
  discoveryItem.finish = response.attributes.finish;
  discoveryItem.id = response.componentId;
  discoveryItem.itemType = response.product.type;
  discoveryItem.installationType = response.product.installationType;
  discoveryItem.itemDescription = response.product.name;
  discoveryItem.manufacturerName = response.product.manufacturerName;
  discoveryItem.material = response.attributes.material;
  discoveryItem.measureType = response.attributes.measureType;
  discoveryItem.size = componentSize(response);

  const priceLaborDetail = determinePriceLaborDetail(response);
  discoveryItem.laborHours = laborHoursFromLaborValue(
    priceLaborDetail.laborHours,
    priceLaborDetail.laborValues,
    laborUnits
  );
  discoveryItem.laborQuantity = priceLaborDetail.laborQuantity;
  discoveryItem.laborValues = priceLaborDetail.laborValues;
  discoveryItem.priceQuantity = priceLaborDetail.priceQuantity;
  discoveryItem.unitPrice = priceLaborDetail.unitPrice;

  discoveryItem.modelSources = determineModelSources(response);

  return discoveryItem;
};

const componentSize = (response: DiscoveryItemResponse): string => {
  return response.componentName && response.componentName !== 'NULL' && response.componentName !== 'Not Specified'
    ? response.componentName
    : 'No Size';
};

const revertComponentSize = (size: string): string => {
  return size === 'No Size' ? 'Not Specified' : size;
};

const determinePriceLaborDetail = (
  response: DiscoveryItemResponse
): {
  unitPrice: number;
  laborHours: number;
  priceQuantity: number;
  laborQuantity: number;
  laborValues: LaborValues;
  currency: string;
} => {
  let unitPrice: number;
  let laborHours: number;
  let priceQuantity: number;
  let laborQuantity: number;
  let laborValues: LaborValues;
  let currency: string;

  laborValues = {} as LaborValues; // HON-25335 - Replace with Map<string, number>

  if (response.contributors) {
    // Luckins
    const luckinsLabor = response.contributors?.find(
      (contributor) => contributor.provider === Contributor.Luckins
    )?.labor;

    const luckinsPricing = response.contributors?.find(
      (contributor) => contributor.provider === Contributor.Luckins
    )?.pricing;

    if (luckinsLabor && luckinsPricing) {
      const laborValue = luckinsLabor.rates?.find((r) => r.type === 'Luckins').value;
      laborHours = isNaN(+laborValue) ? undefined : +laborValue;
      laborValues[LaborUnits.TrimbleLabor] = laborHours;
      laborQuantity = luckinsLabor.uomQuantity;
      priceQuantity = luckinsPricing.uomQuantity;
      unitPrice = luckinsPricing.list;
    }

    // Traser
    const traserPricing = response.contributors?.find(
      (contributor) => contributor.provider === Contributor.Traser
    )?.pricing;

    if (traserPricing) {
      unitPrice = traserPricing.list as number;
      priceQuantity = traserPricing.uomQuantity as number;
      currency = traserPricing.currencyCode;
    }

    // Accubid
    const accubidData = response?.contributors?.find((contributor) => contributor.provider === Contributor.Accubid)
      ?.data as AccubidData;
    if (accubidData) {
      laborHours = accubidData.accubidLabor as number;
      laborValues[LaborUnits.TrimbleLabor] = laborHours;
      laborQuantity = accubidData.uomQuantity as number;
      updateLabor2And3WithFixedFactors(laborValues, laborValues[LaborUnits.TrimbleLabor]);
    }

    // MCAA Labor
    const mcaaLabor = response.contributors?.find((contributor) => contributor.provider === Contributor.MCAA)?.labor;

    if (mcaaLabor) {
      laborHours = mcaaLabor.rates.find((r) => r.type === 'com').value;
      laborQuantity = mcaaLabor.uomQuantity;
      laborValues[LaborUnits.MCAALabor] = laborHours;
      laborValues[LaborUnits.TrimbleLabor] = laborHours * 0.75;
      updateLabor2And3WithFixedFactors(laborValues, laborValues[LaborUnits.TrimbleLabor]);
    }

    // NECA Labor
    const necaLabor = response?.contributors?.find((contributor) => contributor.provider === Contributor.NECA)?.labor;

    if (necaLabor) {
      laborValues[LaborUnits.NECANormal] = necaLabor.rates?.find((r) => r.type === 'Normal')?.value;
      laborValues[LaborUnits.NECADifficult] = necaLabor.rates?.find((r) => r.type === 'Difficult')?.value;
      laborValues[LaborUnits.NECAVeryDifficult] = necaLabor.rates?.find((r) => r.type === 'VeryDifficult')?.value;
    }

    // The below appears to be attempting to default the price and labor quantities (to match) if one or the other is missing.
    // Added a guard to check if price or laborHour values exists or else we risk providing the wrong values
    // The responsbilities should be reviewed by HON-19504
    if (laborQuantity && !priceQuantity && !unitPrice) {
      priceQuantity = laborQuantity;
    } else if (priceQuantity && !laborQuantity && !laborHours) {
      laborQuantity = priceQuantity;
    } else if (!priceQuantity && !laborQuantity && !laborHours && !unitPrice) {
      priceQuantity = 1;
      laborQuantity = 1;
    }
  }
  return {
    unitPrice,
    laborHours,
    priceQuantity,
    laborQuantity,
    laborValues,
    currency,
  };
};

const determineModelSources = (response: DiscoveryItemResponse): string[] => {
  const sources = [];
  if (response.references?.internalSources?.find((src) => src === 'BuildingData') != undefined) {
    sources.push('buildingData');
  }
  if (response.contributors?.find((cont) => cont.provider === 'materia') != undefined) {
    sources.push('materia');
  }
  return sources;
};

const mapFromDiscoveryItemResponse = (
  discoveryItem: DiscoveryItemResponse,
  assemblyComponent: LengthCountAssemblyComponent
): LengthCountAssemblyComponent => {
  if (!discoveryItem) {
    throw new Error('item details not found');
  }
  const priceLaborDetail = discoveryItemMapper.determinePriceLaborDetail(discoveryItem);

  let mappedData = <LengthCountAssemblyComponent>{};

  mappedData.componentId = discoveryItem.componentId;
  mappedData.componentName = discoveryItemMapper.componentSize(discoveryItem);
  mappedData.calculationType = assemblyComponent.calculationType;
  mappedData.quantity = assemblyComponent.quantity;
  mappedData.frequency = assemblyComponent.frequency;
  mappedData.catalogNumber = discoveryItem.references.catalogNumber;
  mappedData.productName = discoveryItem.product.name;
  mappedData.componentGroup = discoveryItem.componentGroup;
  mappedData.productClass = discoveryItem.product.class;
  mappedData.productType = discoveryItem.product.type;
  mappedData.installationType = discoveryItem.product.installationType;
  mappedData.productLine = discoveryItem.product.line;
  mappedData.material = discoveryItem.attributes.material;
  mappedData.color = discoveryItem.attributes.color;
  mappedData.finish = discoveryItem.attributes.finish;
  mappedData.manufacturerName = discoveryItem.product.manufacturerName;
  mappedData.measureType = discoveryItem.attributes.measureType;

  mappedData.pricing = <any>{
    provider: 'traser',
    list: Number(priceLaborDetail.unitPrice),
    uomQuantity: Number(priceLaborDetail.priceQuantity),
    currency: priceLaborDetail.currency,
  };

  mappedData.labor = <any>{
    provider: 'accubid',
    value: Number(priceLaborDetail.laborHours),
    uomQuantity: Number(priceLaborDetail.laborQuantity),
    laborValues: priceLaborDetail.laborValues,
  };

  return mappedData;
};

const laborHoursFromLaborValue = (
  defaultLaborHours: number,
  laborValues: LaborValues,
  laborUnits: LaborUnits
): number => {
  let laborHours = defaultLaborHours;

  // TODO HON-27777: Currently, the default laborHour property is set to zero only when the item has some labor values, but not the desired one.
  // In this story, we want to set the default laborHours to zero for all items, even if laborValues is empty.
  if (laborUnits && laborValues && Object.values(laborValues).length) {
    laborHours = laborValues[laborUnits] ?? 0;
  }
  return laborHours;
};

export const discoveryItemMapper = {
  mapToDiscoveryItem,
  mapFromDiscoveryItemResponse,
  determinePriceLaborDetail,
  componentSize,
  determineModelSources,
  revertComponentSize,
  laborHoursFromLaborValue,
  updateLabor2And3WithFixedFactors,
};

function updateLabor2And3WithFixedFactors(laborValues: LaborValues, labor: number) {
  if (labor && laborValues) {
    laborValues[LaborUnits.Labor2] = labor * 1.25;
    laborValues[LaborUnits.Labor3] = labor * 1.5;
  }
}
