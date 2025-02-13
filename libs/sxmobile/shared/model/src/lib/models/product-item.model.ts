import { QuantityUom } from './quantity-uom.enam';

export interface ProductItem {
  id: string;
  commodityName?: string;
  productName?: string;
  upc?: string;
  manufacturerName?: string;
  manufacturerCatalogCode?: string;
  countryOfOriginName?: string;
  description?: string;
  size?: string;
  material?: string;
  thumbnail?: string;
  image?: string;
  comment?: string;
  quantity?: number;
  quantityUom?: QuantityUom;
  isCustom?: boolean;
  costCode?: string;
}
