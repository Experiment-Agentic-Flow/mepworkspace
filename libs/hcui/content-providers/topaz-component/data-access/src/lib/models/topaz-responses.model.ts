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
  catalogNumber: string;
  productName: string;
  productLine: string;
  productClass: string;
  productType: string;
  manufacturerName: string;
  description: string;
  material: string;
  measureType: string;
  componentGroup: string;
  accubid?: AccubidData;
  traser?: TradeServiceData;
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
