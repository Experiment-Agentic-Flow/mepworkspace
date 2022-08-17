export class TopazSearchResponse {
  pageNumber: number;
  pageSize: number;
  sort?: [];
  itemCount: number;
  totalPages: number;
  totalItems: number;
  items: TopazItemResponse[];
}

export class TopazItemResponse {
  componentId: string;
  componentName: string;
  references: TopazReference;
  attributes: TopazAttributes;
  componentGroup: string;
  accubid?: AccubidData;
  traser?: TradeServiceData;
  product: TopazProduct;
  contributors: TopazContributor[];
}

export class TopazProduct {
  productId: string;
  name: string;
  line: string;
  class: string;
  type: string;
  manufacturerName: string;
  parentManufacturer: string;
  description: string;
  material: string;
  measureType: string;
  componentGroup: string;
  continentCode: string;
  countryCode: string;
}

export class TopazAttributes {
  material: string;
  measureType: string;
  units: string;
}

export class TopazContributor {
  provider: string;
  version: string;
  data: string;
  files: any[];
}

export class TopazReference {
  upcCode: string;
  catalogNumber: string;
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

export class TradeServiceData {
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

export class TopazMultipleItemResponse {
  requestCount: number;
  missingCount: number;
  itemCount: number;
  items: TopazItemResponse[];
}