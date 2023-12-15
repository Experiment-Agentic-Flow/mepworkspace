import { OriginalItem } from "@hcworkspace/sxui/procurement-projects/model";
import { Pricing } from "./common/pricing.model";
import { ResolutionEnum } from "./enum/resolution-enum";

export class OrderLineResponse {
  id: string;
  bomLineId: string;
  catalogNumber: string;
  componentId: string;
  componentName: string;
  catalog: string;
  manufacturerName: string;
  orderId: string;
  size: string;
  costCode: string;
  supplierPrice = 0; //base on discussion with Patrick we decided to hard coded this property
  supplierQuantity = 0; //base on discussion with Patrick we decided to hard coded this property
  resolution?: ResolutionEnum;
  isDeleted = false;
  requestPricing: Pricing;
  responsePricing: Pricing;
  isAlternate: boolean;
  originalItem: OriginalItem;
}
