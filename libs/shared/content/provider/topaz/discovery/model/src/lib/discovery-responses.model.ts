export class DiscoveryItemResponse {
  componentId: string;
  componentName: string;
  references: DiscoveryReference;
  attributes: DiscoveryAttributes;
  componentGroup: string;
  accubid?: AccubidData;
  traser?: TraserData;
  product: DiscoveryProduct;
  contributors: DiscoveryContributor[];
}

export class DiscoveryProduct {
  productId: string;
  name: string;
  line: string;
  class: string;
  type: string;
  installationType: string;
  manufacturerName: string;
  parentManufacturer: string;
  description: string;
  material: string;
  measureType: string;
  componentGroup: string;
  continentCode: string;
  countryCode: string;
}

export class DiscoveryAttributes {
  color: string;
  finish: string;
  material: string;
  measureType: string;
  units: string;
}

export class DiscoveryContributor {
  provider: string;
  version: string;
  data: AccubidData | TraserData | LuckinsData;
  labor?: DiscoveryLabor;
  pricing?: DiscoveryPricing;
  files: any[];
}

export class DiscoveryReference {
  upcCode: string;
  catalogNumber: string;
  internalSources?: string[];
}

export class AccubidData {
  description?: string;
  attributes?: string;
  uom?: string;
  accubidLabor?: number;
  accubidAdd25Percent?: number;
  accubidAdd50Percent?: number;
  uomQuantity?: number;
}

export class TraserData {
  column3Price?: number;
  listPrice?: number;
  currency?: string;
  priceEffectiveDate?: string;
  priceStatus?: string;
  unitOfMeasure?: string;
  uom?: string;
  packageType?: string;
  packageUom?: string;
  packageQuantity?: string;
  uomQuantity?: number;
}

export class LuckinsData {
  currency: string;
  labor: string;
  listPrice: string;
  priceEffectiveDate?: string;
  uom: string;
  uomQuantity: number;
}

export class NECAData {
  ratePik?: number;
  divisionClass?: string;
  sectionClass?: string;
  subSectionClass?: string;
  classHeader?: string;
  rateDescription?: string;
  normalRate?: number;
  difficultRate?: number;
  veryDifficultRate?: number;
  uom?: string;
  uomQuantity?: number;
  notes?: string;
}

export class TopazMultipleItemResponse {
  requestCount: number;
  missingCount: number;
  itemCount: number;
  items: DiscoveryItemResponse[];
}

export class DiscoveryPricing {
  list?: number;
  uomQuantity?: number;
  uom?: string;
  currencyCode?: string;
}

export class DiscoveryLabor {
  rates?: { type: 'com' | 'wam' | 'Luckins'; value: number }[];
  uomQuantity?: number;
}
